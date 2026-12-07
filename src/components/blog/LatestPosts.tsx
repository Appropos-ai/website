import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedPosts } from "@/lib/blog";
import { Container } from "@/components/ui";
import PostCard from "./PostCard";

// "Latest from the blog" on the home page: the 3 newest posts, server-rendered so the
// links are in the HTML (a crawl path from the home page to the blog).
export default async function LatestPosts() {
  const posts = (await getPublishedPosts()).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section id="blog" aria-labelledby="latest-posts" className="bg-background-secondary py-20 md:py-28">
      <Container>
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-4 block font-medium text-primary">From the blog</span>
            <h2 id="latest-posts" className="text-3xl font-bold sm:text-4xl md:text-5xl">
              Latest <span className="gradient-text">answers</span>
            </h2>
          </div>
          <Link href="/blog/" className="inline-flex items-center gap-2 font-medium text-foreground-secondary hover:text-white transition-colors">
            All posts <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug}>
              <PostCard post={p} headingLevel="h3" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
