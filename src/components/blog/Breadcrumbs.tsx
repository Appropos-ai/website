import Link from "next/link";

// Visible breadcrumbs. They match the page's BreadcrumbList JSON-LD (same crumbs).
export default function Breadcrumbs({ crumbs }: { crumbs: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-foreground-secondary">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i < crumbs.length - 1 ? (
              <Link href={c.path} className="hover:text-foreground transition-colors">
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground/80">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
