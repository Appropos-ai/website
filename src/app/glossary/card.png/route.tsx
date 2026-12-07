import { shareCard } from "@/lib/share-card";

// Emits out/glossary/card.png at build time: the glossary page's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "AI glossary", title: "Plain-English definitions of AI terms" });
}
