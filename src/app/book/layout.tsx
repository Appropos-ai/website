import type { Metadata } from "next";
import { SITE_NAME, shareMetadata } from "@/lib/site";

// book/page.tsx is a client component and can't export metadata, so it lives here.
const title = "Book an intro call";
const description =
  "Book a 30-minute video call with Jeff Pelton of Appropos, the Coeur d'Alene AI agent and software studio, to talk through your project.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title} with ${SITE_NAME}`,
  }),
};

export default function BookLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
