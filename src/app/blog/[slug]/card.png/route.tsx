import { getPost, getPublishedPosts } from "@/lib/blog";
import { getTopic } from "@/lib/blog-topics";
import { shareCard } from "@/lib/share-card";

// Emits out/blog/<slug>/card.png at build time, one per published post.
export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) return new Response("Not found", { status: 404 });
  return shareCard({ label: getTopic(post.topics[0])?.name ?? "Blog", title: post.title });
}
