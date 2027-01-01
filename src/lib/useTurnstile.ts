'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Load with next/script; `render=explicit` so the widget is rendered by useTurnstile. */
export const TURNSTILE_SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// Bounds the invisible (non-interactive) check. Once Turnstile shows an interactive
// challenge it is swapped for the much longer INTERACTIVE_TIMEOUT_MS, so the visitor has
// time to solve it but a stuck challenge can't leave the form on "Sending..." forever.
const TOKEN_TIMEOUT_MS = 30_000;
const INTERACTIVE_TIMEOUT_MS = 5 * 60_000;
// How long getToken() waits for a script that is still loading (slow connection)
// before giving up on it.
const SCRIPT_WAIT_MS = 10_000;
const SCRIPT_POLL_MS = 200;

/** Turnstile's script failed to load (or never finished loading), so no token can be made. */
export class TurnstileUnavailableError extends Error {
  constructor() {
    super('Turnstile is not loaded');
    this.name = 'TurnstileUnavailableError';
  }
}

/** The check started but gave no token in time. */
export class TurnstileTimeoutError extends Error {
  constructor() {
    super('Turnstile timed out');
    this.name = 'TurnstileTimeoutError';
  }
}

interface PendingToken {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
  /** An interactive challenge is showing: switch to the longer interactive timeout. */
  extendTimeout: () => void;
}

/**
 * An invisible Cloudflare Turnstile widget that runs its challenge only when asked
 * (`execution: 'execute'`), so the token is always fresh at submit time.
 *
 * Attach `containerRef` to an element that stays mounted, pass `onScriptReady` /
 * `onScriptError` to the Script's `onReady` / `onError`, call `getToken()` on submit and
 * `reset()` after every attempt. If the script is still loading, `getToken()` waits for it
 * (up to SCRIPT_WAIT_MS); it rejects with `TurnstileUnavailableError` when the script
 * failed to load or never finished, so the caller can say so, and with
 * `TurnstileTimeoutError` when the check ran out of time.
 */
export function useTurnstile(siteKey: string) {
  const [loaded, setLoaded] = useState(() => typeof window !== 'undefined' && !!window.turnstile);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const pending = useRef<PendingToken | null>(null);
  const scriptFailed = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!loaded || !container || !window.turnstile) return;
    const settle = (fn: (p: PendingToken) => void) => {
      const current = pending.current;
      pending.current = null;
      if (current) fn(current);
    };
    const id = window.turnstile.render(container, {
      sitekey: siteKey,
      execution: 'execute',
      appearance: 'interaction-only',
      action: 'contact',
      callback: (token) => settle((p) => p.resolve(token)),
      'error-callback': (code) => {
        settle((p) => p.reject(new Error(`Turnstile error ${code ?? ''}`.trim())));
        return true; // handled; don't let Turnstile throw to the console
      },
      'expired-callback': () => settle((p) => p.reject(new Error('Turnstile token expired'))),
      'timeout-callback': () => settle((p) => p.reject(new TurnstileTimeoutError())),
      'before-interactive-callback': () => pending.current?.extendTimeout(),
    });
    widgetId.current = id;
    return () => {
      window.turnstile?.remove(id);
      widgetId.current = null;
    };
  }, [loaded, siteKey]);

  const onScriptReady = useCallback(() => setLoaded(true), []);
  const onScriptError = useCallback(() => {
    scriptFailed.current = true;
    console.error('Turnstile script failed to load');
  }, []);

  /** The rendered widget's id, waiting (bounded) for a script that is still loading. */
  const waitForWidget = useCallback(async (): Promise<string | null> => {
    const deadline = Date.now() + SCRIPT_WAIT_MS;
    while (!scriptFailed.current) {
      if (window.turnstile && widgetId.current) return widgetId.current;
      if (Date.now() >= deadline) return null;
      await new Promise((r) => setTimeout(r, SCRIPT_POLL_MS));
    }
    return null;
  }, []);

  const getToken = useCallback(async () => {
    const id = await waitForWidget();
    if (!id || !window.turnstile) throw new TurnstileUnavailableError();
    const turnstile = window.turnstile;
    return new Promise<string>((resolve, reject) => {
      const expire = () => {
        pending.current = null;
        reject(new TurnstileTimeoutError());
      };
      let timer = setTimeout(expire, TOKEN_TIMEOUT_MS);
      pending.current = {
        extendTimeout: () => {
          clearTimeout(timer);
          timer = setTimeout(expire, INTERACTIVE_TIMEOUT_MS);
        },
        resolve: (token) => {
          clearTimeout(timer);
          resolve(token);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      };
      turnstile.execute(id);
    });
  }, [waitForWidget]);

  // Tokens are single-use; resetting lets the next getToken() run a fresh challenge.
  const reset = useCallback(() => {
    pending.current = null;
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return { containerRef, onScriptReady, onScriptError, getToken, reset };
}
