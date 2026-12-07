import type { PostMeta } from "@/lib/blog";
import PostCard from "./PostCard";

export default function RelatedPosts({ posts }: { posts: PostMeta[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-16">
      <h2 id="related" className="mb-6 text-2xl font-bold md:text-3xl">
        Related posts
      </h2>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <PostCard post={p} headingLevel="h3" />
          </li>
        ))}
      </ul>
    </section>
  );
}
