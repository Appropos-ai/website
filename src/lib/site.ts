import type { Metadata } from "next";
import { BLOG_TOPICS } from "@/lib/blog-topics";
import type { EventGroup, LocalEvent } from "@/lib/events";
import type { GlossaryTerm } from "@/lib/glossary";
import { EVENTS_PATH, GLOSSARY_PATH, LOCAL_PATH } from "@/lib/paths";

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
// `image` is a site path to a 1200×630 PNG (default: the site-wide card). An article
// (a blog post) passes `article` with its dates so og:type is "article".
export function shareMetadata({
  title,
  description,
  imageAlt,
  image = "/og-image.png",
  article,
}: {
  title: string;
  description: string;
  imageAlt: string;
  image?: string;
  article?: { publishedTime: string; modifiedTime?: string; tags?: string[] };
}): Pick<Metadata, "openGraph" | "twitter"> {
  const common = {
    locale: "en_US",
    url: "./",
    siteName: SITE_NAME,
    title,
    description,
    images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
  };
  return {
    openGraph: article
      ? {
          ...common,
          type: "article",
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          authors: [`${SITE_URL}${AUTHOR_PATH}`],
          tags: article.tags,
        }
      : { ...common, type: "website" },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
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
    // The author page (src/app/about/jeff-pelton/), linked from every blog byline.
    path: "/about/jeff-pelton/",
    linkedin: "https://www.linkedin.com/in/jeffreypelton/",
  },
} as const;

// The company's own profiles. These match the footer's social links and are the
// Organization's `sameAs`. The founder's LinkedIn belongs on the Person, not here.
export const SAME_AS = {
  github: "https://github.com/Appropos-ai",
  x: "https://x.com/appropos_ai",
} as const;

// The local page's path lives in paths.ts (no imports) so blog-topics.ts can use it
// without a cycle; it's re-exported here for everything else.
export { AI_COST_ESTIMATOR_PATH, AI_TOOL_PICKER_PATH, EVENTS_PATH, GLOSSARY_PATH, LOCAL_PATH, TOOLS_PATH } from "@/lib/paths";

// Where Appropos works in person. The local page's service-area sentence and the
// Organization's `areaServed` both read this list, so they can't drift apart. Remote
// work anywhere in the US is the `Country` entry in `areaServed`.
export const SERVICE_AREA = [
  { name: "Coeur d'Alene", region: "ID" },
  { name: "Post Falls", region: "ID" },
  { name: "Hayden", region: "ID" },
  { name: "Sandpoint", region: "ID" },
  { name: "Spokane", region: "WA" },
] as const;

// Full state name for each SERVICE_AREA region. Typed by the regions in the list, so a
// town in a new state fails the build until its state is named here.
export const STATE_NAMES: Record<(typeof SERVICE_AREA)[number]["region"], string> = {
  ID: "Idaho",
  WA: "Washington",
};

// The cities an event on /events/ may be in (wider than SERVICE_AREA: it adds Moscow and
// Spokane Valley). src/lib/events.ts fails the build on any other city; an online event
// run by a regional organizer sets city: null. Rules in docs/events.md.
export const EVENT_CITIES = {
  "Coeur d'Alene": "ID",
  "Post Falls": "ID",
  Hayden: "ID",
  Sandpoint: "ID",
  Moscow: "ID",
  Spokane: "WA",
  "Spokane Valley": "WA",
} as const satisfies Record<string, keyof typeof STATE_NAMES>;

export type EventCity = keyof typeof EVENT_CITIES;

export type JsonLdNode = { "@type": string | string[]; "@id"?: string; [key: string]: unknown };

export const AUTHOR_PATH = BUSINESS.founder.path;

export const ORG_ID = `${SITE_URL}/#organization`;
export const FOUNDER_ID = `${SITE_URL}/#founder`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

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
        ...SERVICE_AREA.map((c) => ({ "@type": "City", name: `${c.name}, ${c.region}` })),
        ...[...new Set(SERVICE_AREA.map((c) => c.region))].map((r) => ({ "@type": "State", name: STATE_NAMES[r] })),
        { "@type": "Country", name: "United States" },
      ],
      // What the business covers: the blog's topic hubs, one per specialization area
      // (docs/content-guide.md, "What we cover").
      knowsAbout: BLOG_TOPICS.map((t) => t.name),
      founder: { "@id": FOUNDER_ID },
      sameAs: Object.values(SAME_AS),
    },
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: BUSINESS.founder.name,
      url: `${SITE_URL}${AUTHOR_PATH}`,
      jobTitle: "Founder",
      worksFor: { "@id": ORG_ID },
      sameAs: [BUSINESS.founder.linkedin],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      publisher: { "@id": ORG_ID },
    },
  ],
};

// Page-level JSON-LD (blog posts, the blog index, topic hubs, the author page, the
// Coeur d'Alene page). Each page emits its own <script> next to the root graph above and
// points at its nodes by @id rather than repeating them. Build every node from these
// helpers so they stay in step with the visible page. No FAQPage: an FAQ is visible
// content only.

type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(path: string, crumbs: Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}${path}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

export function blogPostingJsonLd(post: {
  path: string;
  title: string;
  description: string;
  publishDate: string;
  updatedDate?: string;
  image: string;
  topics: string[];
  crumbs: Crumb[];
}): JsonLdNode[] {
  const url = `${SITE_URL}${post.path}`;
  return [
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: post.title,
      description: post.description,
      url,
      mainEntityOfPage: url,
      datePublished: post.publishDate,
      dateModified: post.updatedDate ?? post.publishDate,
      image: { "@type": "ImageObject", url: `${SITE_URL}${post.image}`, width: 1200, height: 630 },
      author: { "@type": "Person", "@id": FOUNDER_ID, name: BUSINESS.founder.name, url: `${SITE_URL}${AUTHOR_PATH}` },
      publisher: { "@id": ORG_ID },
      isPartOf: { "@id": `${SITE_URL}/blog/#blog` },
      keywords: post.topics,
      inLanguage: "en-US",
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    breadcrumbJsonLd(post.path, post.crumbs),
  ];
}

export function blogJsonLd(posts: { path: string; title: string; publishDate: string }[]): JsonLdNode[] {
  return [
    {
      "@type": "Blog",
      "@id": `${SITE_URL}/blog/#blog`,
      name: `${SITE_NAME} blog`,
      url: `${SITE_URL}/blog/`,
      publisher: { "@id": ORG_ID },
      isPartOf: { "@id": WEBSITE_ID },
      inLanguage: "en-US",
      blogPost: posts.map((p) => ({
        "@type": "BlogPosting",
        "@id": `${SITE_URL}${p.path}#article`,
        headline: p.title,
        url: `${SITE_URL}${p.path}`,
        datePublished: p.publishDate,
      })),
    },
    breadcrumbJsonLd("/blog/", [
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog/" },
    ]),
  ];
}

export function collectionJsonLd(page: {
  path: string;
  name: string;
  description: string;
  items: { path: string; title: string }[];
  crumbs: Crumb[];
}): JsonLdNode[] {
  const url = `${SITE_URL}${page.path}`;
  return [
    {
      "@type": "CollectionPage",
      "@id": url,
      url,
      name: page.name,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: page.items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${item.path}`,
          name: item.title,
        })),
      },
    },
    breadcrumbJsonLd(page.path, page.crumbs),
  ];
}

export function profilePageJsonLd(): JsonLdNode[] {
  const url = `${SITE_URL}${AUTHOR_PATH}`;
  return [
    {
      "@type": "ProfilePage",
      "@id": url,
      url,
      name: `${BUSINESS.founder.name}, founder of ${SITE_NAME}`,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": FOUNDER_ID },
      about: { "@id": FOUNDER_ID },
    },
    // The full Person node lives in the root graph (JSON_LD); restate the profile facts
    // here so the page's own graph is complete when read alone.
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: BUSINESS.founder.name,
      url,
      jobTitle: "Founder",
      worksFor: { "@id": ORG_ID },
      sameAs: [BUSINESS.founder.linkedin],
    },
    breadcrumbJsonLd(AUTHOR_PATH, [
      { name: "Home", path: "/" },
      { name: BUSINESS.founder.name, path: AUTHOR_PATH },
    ]),
  ];
}

// The Coeur d'Alene page. The business itself is the root graph's Organization node
// (with the service area in its `areaServed`); this page only points at it.
export function localPageJsonLd(page: { name: string; description: string }): JsonLdNode[] {
  const url = `${SITE_URL}${LOCAL_PATH}`;
  return [
    {
      "@type": "WebPage",
      "@id": url,
      url,
      name: page.name,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      mainEntity: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
    },
    breadcrumbJsonLd(LOCAL_PATH, [
      { name: "Home", path: "/" },
      { name: "Coeur d'Alene", path: LOCAL_PATH },
    ]),
  ];
}

// The events page (/events/): a CollectionPage whose ItemList holds one Event per
// upcoming event. Recurring groups have no date, so they get no Event node. No `offers`:
// a price only appears on the organizer's page, and `isAccessibleForFree` is set only
// when the data says free or paid.
// `organizerUrl` is the organizer's own page (its group's page), never the event's: leave it
// out when there isn't one.
export function eventJsonLd(e: LocalEvent, organizerUrl?: string): JsonLdNode {
  const inPerson = e.venue !== null && e.city !== null;
  const place =
    inPerson && e.city
      ? {
          "@type": "Place",
          name: e.venue,
          address: {
            "@type": "PostalAddress",
            ...(e.address ? { streetAddress: e.address } : {}),
            addressLocality: e.city,
            addressRegion: EVENT_CITIES[e.city],
            addressCountry: "US",
          },
        }
      : null;
  const virtual = e.online ? { "@type": "VirtualLocation", url: e.url } : null;
  const mode = place && virtual ? "Mixed" : place ? "Offline" : "Online";
  return {
    "@type": "Event",
    name: e.title,
    description: e.description,
    startDate: e.start,
    ...(e.end ? { endDate: e.end } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: `https://schema.org/${mode}EventAttendanceMode`,
    location: place && virtual ? [place, virtual] : (place ?? virtual),
    organizer: { "@type": "Organization", name: e.organizer, ...(organizerUrl ? { url: organizerUrl } : {}) },
    url: e.url,
    ...(e.cost === "unknown" ? {} : { isAccessibleForFree: e.cost === "free" }),
  };
}

export function eventsPageJsonLd(page: {
  name: string;
  description: string;
  upcoming: LocalEvent[];
  groups: EventGroup[];
}): JsonLdNode[] {
  const url = `${SITE_URL}${EVENTS_PATH}`;
  // An event's organizer URL is its group's page, when the group is run by that organizer.
  const organizerUrl = (e: LocalEvent) => {
    const g = page.groups.find((g) => g.name === e.recurring);
    return g && g.organizer === e.organizer ? g.url : undefined;
  };
  return [
    {
      "@type": "CollectionPage",
      "@id": url,
      url,
      name: page.name,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
      mainEntity: {
        "@type": "ItemList",
        "@id": `${url}#upcoming`,
        name: "Upcoming events",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: page.upcoming.length,
        itemListElement: page.upcoming.map((e, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: eventJsonLd(e, organizerUrl(e)),
        })),
      },
    },
    breadcrumbJsonLd(EVENTS_PATH, [
      { name: "Home", path: "/" },
      { name: "Events", path: EVENTS_PATH },
    ]),
  ];
}

// The glossary page: a CollectionPage whose main entity is a DefinedTermSet holding one
// DefinedTerm per entry, each with the same anchor (@id) and definition as the visible page.
export function glossaryPageJsonLd(page: { name: string; description: string; terms: GlossaryTerm[] }): JsonLdNode[] {
  const url = `${SITE_URL}${GLOSSARY_PATH}`;
  const setId = `${url}#terms`;
  return [
    {
      "@type": "CollectionPage",
      "@id": url,
      url,
      name: page.name,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
      mainEntity: { "@id": setId },
    },
    {
      "@type": "DefinedTermSet",
      "@id": setId,
      name: "AI glossary: plain-English definitions",
      url,
      publisher: { "@id": ORG_ID },
      inLanguage: "en-US",
      hasDefinedTerm: page.terms.map((t) => ({
        "@type": "DefinedTerm",
        "@id": `${url}#${t.slug}`,
        name: t.term,
        description: t.definition,
        termCode: t.slug,
        url: `${url}#${t.slug}`,
        inDefinedTermSet: { "@id": setId },
      })),
    },
    breadcrumbJsonLd(GLOSSARY_PATH, [
      { name: "Home", path: "/" },
      { name: "Glossary", path: GLOSSARY_PATH },
    ]),
  ];
}

// A free tool's page (/tools/<tool>/): a WebPage whose main entity is the tool itself, a
// free WebApplication that runs in the browser, published by the Organization.
export function toolPageJsonLd(page: {
  path: string;
  name: string;
  description: string;
  appName: string;
  appDescription: string;
  crumbs: Crumb[];
}): JsonLdNode[] {
  const url = `${SITE_URL}${page.path}`;
  const appId = `${url}#app`;
  return [
    {
      "@type": "WebPage",
      "@id": url,
      url,
      name: page.name,
      description: page.description,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      mainEntity: { "@id": appId },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en-US",
    },
    {
      "@type": "WebApplication",
      "@id": appId,
      name: page.appName,
      description: page.appDescription,
      url,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript.",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORG_ID },
      inLanguage: "en-US",
    },
    breadcrumbJsonLd(page.path, page.crumbs),
  ];
}

// The page-level graph as a JSON string, safe to put in a <script> tag.
export function jsonLdScript(nodes: JsonLdNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
