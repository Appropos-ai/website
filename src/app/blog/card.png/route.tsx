import { BLOG_TITLE } from "@/lib/blog";
import { shareCard } from "@/lib/share-card";

// Emits out/blog/card.png at build time: the blog index's share card.
export const dynamic = "force-static";

export function GET() {
  return shareCard({ label: "Appropos blog", title: BLOG_TITLE });
}
