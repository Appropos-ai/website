import { shareCard } from "@/lib/share-card";

// Emits out/events/card.png at build time: the events page's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Coeur d'Alene & Spokane", title: "AI & tech events in North Idaho and Spokane" });
}
