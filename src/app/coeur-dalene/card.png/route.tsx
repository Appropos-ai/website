import { shareCard } from "@/lib/share-card";

// Emits out/coeur-dalene/card.png at build time: the Coeur d'Alene page's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Coeur d'Alene, Idaho", title: "AI & software development in Coeur d'Alene" });
}
