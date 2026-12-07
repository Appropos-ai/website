import { type JsonLdNode, jsonLdScript } from "@/lib/site";

// A page's own JSON-LD graph, alongside the root layout's.
export default function JsonLd({ nodes }: { nodes: JsonLdNode[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(nodes) }} />;
}
