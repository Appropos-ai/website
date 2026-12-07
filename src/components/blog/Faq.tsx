import type { FaqItem } from "@/lib/blog";

// A post's FAQ, rendered from its frontmatter as visible text (no FAQPage JSON-LD).
export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section aria-labelledby="faq" className="mt-16">
      <h2 id="faq" className="mb-6 text-2xl font-bold md:text-3xl">
        Frequently asked questions
      </h2>
      <dl className="space-y-4">
        {items.map((item) => (
          <div key={item.q} className="rounded-2xl border border-border bg-card p-6">
            <dt className="mb-2 text-lg font-semibold">{item.q}</dt>
            <dd className="text-foreground-secondary leading-relaxed">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
