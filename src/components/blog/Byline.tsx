import Link from "next/link";
import { formatDate } from "@/lib/blog";
import { AUTHOR_PATH, BUSINESS } from "@/lib/site";

// "By Jeff Pelton · Published … · Updated …", with the name linking the author page.
export default function Byline({ publishDate, updatedDate }: { publishDate: string; updatedDate?: string }) {
  return (
    <p className="text-sm text-foreground-secondary">
      By{" "}
      <Link href={AUTHOR_PATH} rel="author" className="text-foreground font-medium hover:text-primary transition-colors">
        {BUSINESS.founder.name}
      </Link>
      <span aria-hidden="true"> · </span>
      Published <time dateTime={publishDate}>{formatDate(publishDate)}</time>
      {updatedDate && (
        <>
          <span aria-hidden="true"> · </span>
          Updated <time dateTime={updatedDate}>{formatDate(updatedDate)}</time>
        </>
      )}
    </p>
  );
}
