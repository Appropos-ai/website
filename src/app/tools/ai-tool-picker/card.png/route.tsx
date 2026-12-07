import { shareCard } from "@/lib/share-card";

// Emits out/tools/ai-tool-picker/card.png at build time: the picker's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Free tool", title: "Which AI tool should my business use?" });
}
