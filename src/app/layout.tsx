import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BUSINESS, JSON_LD, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, shareMetadata } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    // Pages that set their own `title` get the brand suffix.
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: BUSINESS.founder.name, url: BUSINESS.founder.linkedin }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // Relative to metadataBase, so each page gets its own canonical and og:url.
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    imageAlt: "Appropos: AI agents and custom software, built in Coeur d'Alene",
  }),
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  metadataBase: new URL(SITE_URL),
};

// Umami's data-before-send hook: drops the contact-form fields from reported addresses, in case
// an old /?name=...&email=...&message=... address is reopened. Other parameters (utm_source) stay.
// Inline, so it exists before the tracker loads. An address it can't parse loses its whole query.
const UMAMI_BEFORE_SEND = `window.umamiBeforeSend = function (type, payload) {
  function clean(value) {
    if (!value || value.indexOf('?') < 0) return value;
    try {
      var url = new URL(value, location.origin);
      var fields = ['name', 'email', 'message'].filter(function (f) { return url.searchParams.has(f); });
      if (!fields.length) return value;
      fields.forEach(function (f) { url.searchParams.delete(f); });
      return value.charAt(0) === '/' ? url.pathname + url.search + url.hash : url.href;
    } catch (e) {
      return value.split('?')[0];
    }
  }
  return Object.assign({}, payload, { url: clean(payload.url), referrer: clean(payload.referrer) });
};`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <script dangerouslySetInnerHTML={{ __html: UMAMI_BEFORE_SEND }} />
        <Script
          src="https://s.wefav.com/js/site.js"
          data-website-id="14e56690-b708-4e28-8eb6-80e6d5aef7c4"
          data-domains="appropos.ai,www.appropos.ai"
          data-before-send="umamiBeforeSend"
          strategy="afterInteractive"
        />
        <script
          type="application/ld+json"
          // Static data from src/lib/site.ts; escape "<" so it can't close the tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
