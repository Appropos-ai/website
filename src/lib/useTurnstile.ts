'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Load with next/script; `render=explicit` so the widget is rendered by useTurnstile. */
export const TURNSTILE_SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// Bounds the invisible (non-interactive) check only. Once Turnstile shows an interactive
// challenge this timer is cleared and the visitor gets as long as Turnstile allows.
const TOKEN_TIMEOUT_MS = 30_000;

/** Turnstile's script didn't load (blocked or still loading), so no token can be made. */
export class TurnstileUnavailableError extends Error {
  constructor() {
    super('Turnstile is not loaded');
    this.name = 'TurnstileUnavailableError';
  }
}

interface PendingToken {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
  /** Stop the invisible-check timeout (an interactive challenge is showing). */
  pauseTimeout: () => void;
}

/**
 * An invisible Cloudflare Turnstile widget that runs its challenge only when asked
 * (`execution: 'execute'`), so the token is always fresh at submit time.
 *
 * Attach `containerRef` to an element that stays mounted, pass `onScriptReady` /
 * `onScriptError` to the Script's `onReady` / `onError`, call `getToken()` on submit and
 * `reset()` after every attempt. `getToken()` rejects with `TurnstileUnavailableError`
 * when the script isn't available, so the caller can say so.
 */
export function useTurnstile(siteKey: string) {
  const [loaded, setLoaded] = useState(() => typeof window !== 'undefined' && !!window.turnstile);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const pending = useRef<PendingToken | null>(null);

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
      'timeout-callback': () => settle((p) => p.reject(new Error('Turnstile timed out'))),
      'before-interactive-callback': () => pending.current?.pauseTimeout(),
    });
    widgetId.current = id;
    return () => {
      window.turnstile?.remove(id);
      widgetId.current = null;
    };
  }, [loaded, siteKey]);

  const onScriptReady = useCallback(() => setLoaded(true), []);
  const onScriptError = useCallback(() => {
    console.error('Turnstile script failed to load');
  }, []);

  const getToken = useCallback(
    () =>
      new Promise<string>((resolve, reject) => {
        const id = widgetId.current;
        if (!window.turnstile || !id) {
          reject(new TurnstileUnavailableError());
          return;
        }
        const timer = setTimeout(() => {
          pending.current = null;
          reject(new Error('Turnstile timed out'));
        }, TOKEN_TIMEOUT_MS);
        pending.current = {
          pauseTimeout: () => clearTimeout(timer),
          resolve: (token) => {
            clearTimeout(timer);
            resolve(token);
          },
          reject: (error) => {
            clearTimeout(timer);
            reject(error);
          },
        };
        window.turnstile.execute(id);
      }),
    [],
  );

  // Tokens are single-use; resetting lets the next getToken() run a fresh challenge.
  const reset = useCallback(() => {
    pending.current = null;
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return { containerRef, onScriptReady, onScriptError, getToken, reset };
}
