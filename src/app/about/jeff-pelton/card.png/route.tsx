import { BUSINESS, SITE_NAME } from "@/lib/site";
import { shareCard } from "@/lib/share-card";

// Emits out/about/jeff-pelton/card.png at build time: the author page's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "About the author", title: `${BUSINESS.founder.name}, founder of ${SITE_NAME}` });
}
