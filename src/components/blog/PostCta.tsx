import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { BUSINESS } from "@/lib/site";

// The one call to action on a post or the Coeur d'Alene page: "Book a call" → /book/
// (docs/content-guide.md).
export default function PostCta() {
  return (
    <aside className="mt-16 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-secondary/10 to-transparent p-8 text-center">
      <h2 className="mb-3 text-2xl font-bold">Talk it through with {BUSINESS.founder.name}</h2>
      <p className="mx-auto mb-6 max-w-xl text-foreground-secondary">
        A 30-minute video call about your project: what to build, whether AI fits, and what it would take.
      </p>
      <Link
        href="/book/"
        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-gradient-to-r from-primary via-secondary to-accent px-7 py-3.5 font-semibold text-white shadow-lg shadow-primary/30 transition-shadow hover:shadow-xl hover:shadow-primary/40"
      >
        <CalendarDays size={18} aria-hidden="true" />
        Book a call
      </Link>
    </aside>
  );
}
