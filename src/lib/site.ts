import type { Metadata } from "next";

// Canonical site origin. Used by metadataBase (layout.tsx), robots.ts and sitemap.ts.
export const SITE_URL = "https://appropos.ai";

export const SITE_NAME = "Appropos";

// Home-page title and description, also used for Open Graph and Twitter.
// public/site.webmanifest is a static file with its own name and description: keep it
// in step with these by hand.
export const SITE_TITLE = "AI Agent & Software Development in Coeur d'Alene | Appropos";
export const SITE_DESCRIPTION =
  "Appropos builds AI agents, automation and custom web and mobile software for businesses in Coeur d'Alene, Idaho, and remotely. Founded by Jeff Pelton.";

// Open Graph and Twitter for a page. A child segment's openGraph/twitter replaces the
// root's rather than merging, so every layout that sets its own title builds both from
// here and the share image, handles and site name stay in one place.
export function shareMetadata({
  title,
  description,
  imageAlt,
}: {
  title: string;
  description: string;
  imageAlt: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "./",
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
      site: "@appropos_ai",
      creator: "@appropos_ai",
    },
  };
}

// Facts about the business. Only verifiable facts: a service-area business with no
// street address, no ratings and no prices.
export const BUSINESS = {
  name: SITE_NAME,
  email: "contact@appropos.ai",
  logo: `${SITE_URL}/android-chrome-512x512.png`,
  locality: "Coeur d'Alene",
  region: "ID",
  country: "US",
  founder: {
    name: "Jeff Pelton",
    linkedin: "https://www.linkedin.com/in/jeffreypelton/",
  },
} as const;

// The company's own profiles. These match the footer's social links and are the
// Organization's `sameAs`. The founder's LinkedIn belongs on the Person, not here.
export const SAME_AS = {
  github: "https://github.com/Appropos-ai",
  x: "https://x.com/appropos_ai",
} as const;

type JsonLdNode = { "@type": string | string[]; "@id"?: string; [key: string]: unknown };

const ORG_ID = `${SITE_URL}/#organization`;
const FOUNDER_ID = `${SITE_URL}/#founder`;

// One @graph emitted by the root layout as <script type="application/ld+json">.
export const JSON_LD: { "@context": string; "@graph": JsonLdNode[] } = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": ORG_ID,
      name: BUSINESS.name,
      url: `${SITE_URL}/`,
      logo: BUSINESS.logo,
      image: `${SITE_URL}/og-image.png`,
      description: SITE_DESCRIPTION,
      email: BUSINESS.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: BUSINESS.locality,
        addressRegion: BUSINESS.region,
        addressCountry: BUSINESS.country,
      },
      areaServed: [
        { "@type": "City", name: "Coeur d'Alene, ID" },
        { "@type": "State", name: "Idaho" },
        { "@type": "Country", name: "United States" },
      ],
      founder: { "@id": FOUNDER_ID },
      sameAs: Object.values(SAME_AS),
    },
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: BUSINESS.founder.name,
      jobTitle: "Founder",
      worksFor: { "@id": ORG_ID },
      sameAs: [BUSINESS.founder.linkedin],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      publisher: { "@id": ORG_ID },
    },
  ],
};
