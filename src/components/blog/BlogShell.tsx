import type { ReactNode } from "react";
import { Footer, Navigation } from "@/components/layout";
import { Container } from "@/components/ui";

// The frame for the blog and author pages: the site nav, a content column clear of the
// fixed header, and the footer.
export default function BlogShell({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" | "lg" }) {
  return (
    <>
      <Navigation />
      <main className="pt-28 pb-20 md:pt-36 md:pb-28">
        <Container size={size}>{children}</Container>
      </main>
      <Footer />
    </>
  );
}
