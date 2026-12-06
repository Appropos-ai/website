import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

// book/page.tsx is a client component and can't export metadata, so it lives here.
const title = "Book an intro call";
const description =
  "Book a 30-minute video call with Jeff Pelton of Appropos, the Coeur d'Alene AI agent and software studio, to talk through your project.";

// Child openGraph/twitter objects replace the root's rather than merging, so the
// share image is repeated here.
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "./",
    siteName: SITE_NAME,
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${title} with ${SITE_NAME}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: ["/og-image.png"],
    site: "@appropos_ai",
    creator: "@appropos_ai",
  },
};

export default function BookLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
