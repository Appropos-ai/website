// Cloudflare Turnstile (https://challenges.cloudflare.com/turnstile/v0/api.js),
// loaded with render=explicit by src/components/sections/Contact.tsx.
interface TurnstileRenderOptions {
  sitekey: string;
  execution?: 'render' | 'execute';
  appearance?: 'always' | 'execute' | 'interaction-only';
  size?: 'normal' | 'flexible' | 'compact' | 'invisible';
  action?: string;
  callback?: (token: string) => void;
  'error-callback'?: (errorCode?: string) => void | boolean;
  'expired-callback'?: () => void;
  'timeout-callback'?: () => void;
  'before-interactive-callback'?: () => void;
  'after-interactive-callback'?: () => void;
}

interface Window {
  turnstile?: {
    render: (container: string | HTMLElement, options: TurnstileRenderOptions) => string;
    execute: (container: string | HTMLElement, options?: Partial<TurnstileRenderOptions>) => void;
    reset: (widgetId?: string) => void;
    remove: (widgetId?: string) => void;
    getResponse: (widgetId?: string) => string | undefined;
  };
}
