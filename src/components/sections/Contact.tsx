'use client';

import { useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Send, Mail, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import Link from 'next/link';
import Script from 'next/script';
import { Section, Button } from '@/components/ui';
import {
  TURNSTILE_SCRIPT,
  TurnstileTimeoutError,
  TurnstileUnavailableError,
  useTurnstile,
} from '@/lib/useTurnstile';

interface FormData {
  name: string;
  email: string;
  message: string;
}

const contactInfo = [
  {
    icon: Mail,
    title: 'Email',
    value: 'contact@appropos.ai',
    href: 'mailto:contact@appropos.ai',
    isExternal: true,
  },
  {
    icon: Calendar,
    title: 'Book a Call',
    value: 'Schedule an intro call',
    href: '/book',
    isExternal: false,
  },
];

// Same-origin Cloudflare Pages Function (functions/api/contact.ts).
const CONTACT_ENDPOINT = '/api/contact';

// Same caps the Function enforces (functions/api/contact.ts).
const MAX_NAME = 200;
const MAX_MESSAGE = 5000;
const notBlank = (label: string) => (value: string) =>
  value.trim().length > 0 || `${label} is required`;

const GENERIC_ERROR =
  'Failed to send message. Please try again or email us directly at contact@appropos.ai.';
const VERIFICATION_UNAVAILABLE_ERROR =
  "Our spam check couldn't load (a browser extension or network filter may be blocking " +
  'challenges.cloudflare.com). Please try again in a moment, or email us directly at ' +
  'contact@appropos.ai.';

/** An error whose message is safe to show the visitor as-is. */
class VisibleError extends Error {}

/**
 * Why a submit failed, sent with the failed `contact-submit` event. Fixed codes only:
 * never add visitor data or raw error text.
 */
type FailureReason =
  | 'turnstile-unavailable' // its script didn't load
  | 'turnstile-timeout'
  | 'turnstile-error'
  | 'network' // the request got no response
  | 'verification' // the Function rejected the token
  | 'validation' // any other 400
  | 'server'; // any other non-OK response

// False in the static HTML and while hydrating, true once React handles the form.
const subscribeNever = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

// Cloudflare rewrites email addresses in served HTML into links that need JavaScript to
// decode; the email_off comments stop that. JSX can't emit comments, hence the raw HTML.
const NOSCRIPT_EMAIL_HTML =
  '<!--email_off--><a href="mailto:contact@appropos.ai" class="text-primary underline">' +
  'contact@appropos.ai</a><!--/email_off-->';

// Public Turnstile site key (widget "appropos contact form", invisible mode).
// NEXT_PUBLIC_TURNSTILE_SITE_KEY exists only so local runs can use Cloudflare's test key.
const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAGjRPLIzGepT11ZD';

export default function Contact() {
  const hydrated = useHydrated();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    containerRef: turnstileRef,
    onScriptReady: onTurnstileReady,
    onScriptError: onTurnstileError,
    getToken: getTurnstileToken,
    reset: resetTurnstile,
  } = useTurnstile(TURNSTILE_SITE_KEY);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    let failureReason: FailureReason = 'turnstile-error';
    
    try {
      const turnstileToken = await getTurnstileToken();
      failureReason = 'network';
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
          turnstileToken,
        }),
      });
      
      if (!response.ok) {
        failureReason = 'server';
        // A 400 carries a specific validation message; show it, since retrying won't help.
        if (response.status === 400) {
          const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
          failureReason = body?.error === 'Verification failed' ? 'verification' : 'validation';
          if (typeof body?.error === 'string' && failureReason === 'validation') {
            throw new VisibleError(`${body.error}.`);
          }
        }
        throw new Error('Failed to send message');
      }
      
      // Track successful form submission
      window.umami?.track('contact-submit', { success: true });
      
      setIsSubmitted(true);
      reset();
      
      // Reset success message after 5 seconds
      setTimeout(() => setIsSubmitted(false), 5000);
    } catch (error) {
      console.error('Form submission error:', error);
      
      if (error instanceof TurnstileUnavailableError) failureReason = 'turnstile-unavailable';
      if (error instanceof TurnstileTimeoutError) failureReason = 'turnstile-timeout';
      
      // Track failed form submission
      window.umami?.track('contact-submit', { success: false, reason: failureReason });
      
      setSubmitError(
        error instanceof VisibleError
          ? error.message
          : error instanceof TurnstileUnavailableError
            ? VERIFICATION_UNAVAILABLE_ERROR
            : GENERIC_ERROR,
      );
    } finally {
      resetTurnstile();
      setIsSubmitting(false);
    }
  };

  return (
    <Section id="contact">
      {/* The section starts at opacity 0 and only JavaScript fades it in, so show it here. */}
      <noscript>
        <style>{'#contact{opacity:1!important}'}</style>
        <p className="text-lg">
          The contact form needs JavaScript. You can email us instead at{' '}
          <span dangerouslySetInnerHTML={{ __html: NOSCRIPT_EMAIL_HTML }} />.
        </p>
      </noscript>
      <Script
        src={TURNSTILE_SCRIPT}
        strategy="afterInteractive"
        onReady={onTurnstileReady}
        onError={onTurnstileError}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Left Content */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-medium mb-4 block"
          >
            Contact Us
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6"
          >
            Let&apos;s Start a <span className="gradient-text">Project</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-foreground-secondary mb-8 text-lg"
          >
            Ready to transform your ideas into reality? Get in touch with us today, 
            and let&apos;s discuss how we can help your business grow.
          </motion.p>

          {/* Contact Info */}
          <div className="space-y-4">
            {contactInfo.map((info, index) => {
              const content = (
                <>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <info.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-foreground-secondary">{info.title}</div>
                    <div className="font-medium">{info.value}</div>
                  </div>
                </>
              );

              const className = "flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:bg-card-hover hover:border-border-hover transition-all duration-300 group";

              return info.isExternal ? (
                <motion.a
                  key={info.title}
                  href={info.href}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className={className}
                >
                  {content}
                </motion.a>
              ) : (
                <motion.div
                  key={info.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Link href={info.href} className={className}>
                    {content}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Content - Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="bg-card border-2 border-border rounded-2xl p-6 sm:p-8 shadow-lg shadow-black/20"
        >
          {isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center h-full py-12 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Message Sent!</h3>
              <p className="text-foreground-secondary">
                Thank you for reaching out. We&apos;ll get back to you soon.
              </p>
            </motion.div>
          ) : (
            // method="post": a submit React doesn't handle must never put the fields in the URL.
            <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Error Message */}
              {submitError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{submitError}</p>
                </motion.div>
              )}

              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  {...register('name', {
                    required: 'Name is required',
                    validate: notBlank('Name'),
                    maxLength: {
                      value: MAX_NAME,
                      message: `Name must be at most ${MAX_NAME} characters`,
                    },
                  })}
                  className={`w-full px-4 py-3 rounded-lg bg-input-bg border-2 text-foreground ${
                    errors.name ? 'border-red-500' : 'border-input-border'
                  } focus:border-input-focus focus:ring-2 focus:ring-input-focus/30 outline-none transition-all placeholder:text-foreground-secondary/60`}
                  placeholder="John Doe"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email <span className="text-primary">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  className={`w-full px-4 py-3 rounded-lg bg-input-bg border-2 text-foreground ${
                    errors.email ? 'border-red-500' : 'border-input-border'
                  } focus:border-input-focus focus:ring-2 focus:ring-input-focus/30 outline-none transition-all placeholder:text-foreground-secondary/60`}
                  placeholder="john@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              {/* Message Field */}
              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message <span className="text-primary">*</span>
                </label>
                <textarea
                  id="message"
                  rows={5}
                  {...register('message', {
                    required: 'Message is required',
                    validate: notBlank('Message'),
                    maxLength: {
                      value: MAX_MESSAGE,
                      message: `Message must be at most ${MAX_MESSAGE} characters`,
                    },
                  })}
                  className={`w-full px-4 py-3 rounded-lg bg-input-bg border-2 text-foreground ${
                    errors.message ? 'border-red-500' : 'border-input-border'
                  } focus:border-input-focus focus:ring-2 focus:ring-input-focus/30 outline-none transition-all resize-none placeholder:text-foreground-secondary/60`}
                  placeholder="Tell us about your project..."
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!hydrated || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
          )}
          {/* Turnstile widget: invisible unless Cloudflare needs an interactive check. */}
          <div ref={turnstileRef} className="mt-4 flex justify-center empty:hidden" />
        </motion.div>
      </div>
    </Section>
  );
}
