import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

// The 1200×630 Open Graph / Twitter card for a blog post, topic hub, the blog index and
// the author page. Rendered at build time by force-static route handlers named
// `card.png/route.tsx`, so each card is a real .png file in out/. It shows only the page
// title, a small label and the Appropos wordmark: no claims, no figures.

export const CARD_SIZE = { width: 1200, height: 630 };

function titleSize(title: string): number {
  if (title.length <= 32) return 76;
  if (title.length <= 48) return 66;
  return 58;
}

export function shareCard({ label, title }: { label: string; title: string }): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0a0a0f",
          backgroundImage:
            "radial-gradient(circle at 85% 10%, rgba(139,92,246,0.45), transparent 45%), radial-gradient(circle at 5% 95%, rgba(59,130,246,0.40), transparent 50%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase", color: "#a1a1aa" }}>
          {label}
        </div>
        <div style={{ display: "flex", fontSize: titleSize(title), fontWeight: 700, lineHeight: 1.12, maxWidth: 1040 }}>
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              fontSize: 44,
              fontWeight: 800,
              backgroundImage: "linear-gradient(90deg, #ffffff, #3b82f6, #8b5cf6)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {SITE_NAME}
          </div>
          <div style={{ display: "flex", width: 240, height: 6, borderRadius: 3, backgroundImage: "linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)" }} />
        </div>
      </div>
    ),
    CARD_SIZE,
  );
}

export function cardPath(pagePath: string): string {
  return `${pagePath}card.png`;
}
