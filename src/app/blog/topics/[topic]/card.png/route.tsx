import { BLOG_TOPICS, getTopic } from "@/lib/blog-topics";
import { shareCard } from "@/lib/share-card";

// Emits out/blog/topics/<topic>/card.png at build time, one per topic hub.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_TOPICS.map((t) => ({ topic: t.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ topic: string }> }) {
  const topic = getTopic((await params).topic);
  if (!topic) return new Response("Not found", { status: 404 });
  return shareCard({ label: "Appropos blog · Topic", title: topic.title });
}
