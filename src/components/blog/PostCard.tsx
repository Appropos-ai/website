import Link from "next/link";
import { formatDate, postPath, type PostMeta } from "@/lib/blog";
import { getTopic } from "@/lib/blog-topics";

// One post in a list: the blog index, a topic hub, related posts, the home strip.
export default function PostCard({ post, headingLevel = "h2" }: { post: PostMeta; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const topic = getTopic(post.topics[0]);
  return (
    <article className="group relative h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-border-hover hover:bg-card-hover">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-primary">
        {topic?.name}
        <span aria-hidden="true" className="text-foreground-secondary"> · </span>
        <time dateTime={post.publishDate} className="text-foreground-secondary normal-case tracking-normal">
          {formatDate(post.publishDate)}
        </time>
      </p>
      <Heading className="mb-3 text-xl font-semibold leading-snug">
        <Link href={postPath(post.slug)} className="after:absolute after:inset-0 group-hover:text-white">
          {post.title}
        </Link>
      </Heading>
      <p className="text-foreground-secondary">{post.description}</p>
    </article>
  );
}
