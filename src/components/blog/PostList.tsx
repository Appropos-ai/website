import type { PostMeta } from "@/lib/blog";
import PostCard from "./PostCard";

export default function PostList({ posts, headingLevel }: { posts: PostMeta[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {posts.map((p) => (
        <li key={p.slug}>
          <PostCard post={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
