import type { ReactNode } from "react";
import { Footer, Navigation } from "@/components/layout";
import { Container } from "@/components/ui";

// The frame for the blog and author pages: the site nav, a content column clear of the
// fixed header, and the footer. The wrapping div gives Next's client-side navigation one
// in-flow element to measure for its scroll-to-top; without it, it measures the fixed
// header (mid-intro animation, above the viewport) and scrolls the new page mid-way.
export default function BlogShell({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" | "lg" }) {
  return (
    <div>
      <Navigation />
      <main className="pt-28 pb-20 md:pt-36 md:pb-28">
        <Container size={size}>{children}</Container>
      </main>
      <Footer />
    </div>
  );
}
