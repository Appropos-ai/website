// Site paths that both src/lib/site.ts and src/lib/blog-topics.ts need. This file
// imports nothing, so site.ts can read the topic registry (for `knowsAbout`) without an
// import cycle. Import these from "@/lib/site", which re-exports them.

// The local page (src/app/coeur-dalene/): the one page that owns local searches. Nearby
// towns are named on it, never given pages of their own (docs/content-guide.md).
export const LOCAL_PATH = "/coeur-dalene/";
