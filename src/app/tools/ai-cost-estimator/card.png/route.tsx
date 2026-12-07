import { shareCard } from "@/lib/share-card";

// Emits out/tools/ai-cost-estimator/card.png at build time: the estimator's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Free tool", title: "What does AI cost a small business?" });
}
