/**
 * POST /api/contact — the contact form's backend (Cloudflare Pages Function).
 *
 * Verifies the Turnstile token, validates the fields, and sends one plain-text
 * email through authenticated SMTP submission (STARTTLS on 587). Configuration
 * comes only from the Pages project's variables and secrets; see README.md.
 *
 * Responses: 200 {ok:true} · 400 {ok:false,error} · 405 · 413 (body > 32 KB)
 * · 500 (missing config) · 502 {ok:false} (SMTP failure).
 */
import { LogLevel, WorkerMailer } from 'worker-mailer';

interface Env {
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  CONTACT_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const REQUIRED_ENV = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'CONTACT_TO',
  'TURNSTILE_SECRET_KEY',
] as const;

const FROM_NAME = 'Appropos website';
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const MAX_NAME = 200;
const MAX_EMAIL = 320;
const MAX_MESSAGE = 5000;
// worker-mailer Q-encodes a non-ASCII subject as one unfolded encoded-word (up to 9
// chars per CJK character), so a 200-char name could push the Subject line past RFC
// 5322's 998-char limit. The subject gets a shortened name; the body has it in full.
const MAX_SUBJECT_NAME = 60;
// The largest valid body (capped fields + a Turnstile token) is well under 32 KB.
const MAX_BODY_BYTES = 32 * 1024;
// Same shape the form enforces client-side.
const EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function subjectName(name: string): string {
  const chars = Array.from(name); // code points, so a surrogate pair is never split
  return chars.length > MAX_SUBJECT_NAME ? `${chars.slice(0, MAX_SUBJECT_NAME).join('')}…` : name;
}

/** Header-bound values: no CR/LF, so nothing can inject extra headers. */
function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ');
}

/**
 * The body as text, or null once it passes `limit` bytes. Counts bytes as they stream
 * in, so a chunked upload with no Content-Length is cut off instead of fully buffered.
 */
async function readBodyCapped(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

interface ContactFields {
  name: string;
  email: string;
  message: string;
  turnstileToken: string;
}

function validate(body: unknown): ContactFields | string {
  if (typeof body !== 'object' || body === null) return 'Invalid request body';
  const raw = body as Record<string, unknown>;
  const str = (key: string) => (typeof raw[key] === 'string' ? (raw[key] as string).trim() : '');

  const name = stripCrlf(str('name')).trim();
  const email = stripCrlf(str('email')).trim();
  const message = str('message');
  const turnstileToken = str('turnstileToken');

  if (!name) return 'Name is required';
  if (!email) return 'Email is required';
  if (!message) return 'Message is required';
  if (name.length > MAX_NAME) return `Name must be at most ${MAX_NAME} characters`;
  if (email.length > MAX_EMAIL) return `Email must be at most ${MAX_EMAIL} characters`;
  if (message.length > MAX_MESSAGE) return `Message must be at most ${MAX_MESSAGE} characters`;
  if (!EMAIL_RE.test(email)) return 'Invalid email address';
  if (!turnstileToken) return 'Verification failed';

  return { name, email, message, turnstileToken };
}

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  try {
    const res = await fetch(SITEVERIFY_URL, { method: 'POST', body: form });
    if (!res.ok) return false;
    const outcome = (await res.json()) as { success?: boolean };
    return outcome.success === true;
  } catch (err) {
    console.error('contact: Turnstile siteverify failed:', err instanceof Error ? err.message : err);
    return false;
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const missing = REQUIRED_ENV.filter((key) => !env[key]);
  if (missing.length > 0) {
    console.error(`contact: missing configuration: ${missing.join(', ')}`);
    return json(500, { ok: false, error: 'Server misconfigured' });
  }
  const port = Number(env.SMTP_PORT);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    console.error('contact: SMTP_PORT is not a valid port number');
    return json(500, { ok: false, error: 'Server misconfigured' });
  }

  const contentType = request.headers.get('Content-Type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return json(400, { ok: false, error: 'Expected application/json' });
  }

  // Refuse oversized bodies before buffering or parsing them.
  const declaredLength = Number(request.headers.get('Content-Length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: 'Request too large' });
  }
  const rawBody = await readBodyCapped(request, MAX_BODY_BYTES);
  if (rawBody === null) {
    return json(413, { ok: false, error: 'Request too large' });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' });
  }

  const fields = validate(body);
  if (typeof fields === 'string') return json(400, { ok: false, error: fields });

  const human = await verifyTurnstile(
    fields.turnstileToken,
    env.TURNSTILE_SECRET_KEY!,
    request.headers.get('CF-Connecting-IP'),
  );
  if (!human) return json(400, { ok: false, error: 'Verification failed' });

  const timestamp = new Date().toISOString();
  const text = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Received: ${timestamp} (UTC)`,
    '',
    'Message:',
    fields.message,
    '',
  ].join('\r\n');

  try {
    await WorkerMailer.send(
      {
        host: env.SMTP_HOST!,
        port,
        secure: false,
        startTls: true,
        credentials: { username: env.SMTP_USER!, password: env.SMTP_PASS! },
        authType: ['plain', 'login'],
        // The library's DEBUG/INFO logs echo the SMTP dialogue (including AUTH);
        // keep it silent and log only our own summary below.
        logLevel: LogLevel.NONE,
        name: 'appropos.ai',
        socketTimeoutMs: 15_000,
        responseTimeoutMs: 15_000,
      },
      {
        from: { name: FROM_NAME, email: env.SMTP_USER! },
        to: env.CONTACT_TO!,
        reply: fields.email,
        subject: `appropos.ai contact: ${subjectName(fields.name)}`,
        text,
      },
    );
  } catch (err) {
    console.error('contact: SMTP send failed:', err instanceof Error ? err.message : String(err));
    return json(502, { ok: false });
  }

  return json(200, { ok: true });
};

export const onRequest: PagesFunction<Env> = async () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: 'POST' },
  });
