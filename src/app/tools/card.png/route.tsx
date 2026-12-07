import { shareCard } from "@/lib/share-card";

// Emits out/tools/card.png at build time: the free tools index's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Free tools", title: "Free AI tools for small businesses" });
}
