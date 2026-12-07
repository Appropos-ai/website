import Link from "next/link";
import { getTopic, topicPath } from "@/lib/blog-topics";

export default function TopicChips({ topics }: { topics: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {topics.map((slug) => {
        const topic = getTopic(slug);
        if (!topic) return null;
        return (
          <li key={slug}>
            <Link
              href={topicPath(slug)}
              className="inline-block rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:border-primary hover:text-white transition-colors"
            >
              {topic.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
