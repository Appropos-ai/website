// Site paths that both src/lib/site.ts and src/lib/blog-topics.ts need. This file
// imports nothing, so site.ts can read the topic registry (for `knowsAbout`) without an
// import cycle. Import these from "@/lib/site", which re-exports them.

// The local page (src/app/coeur-dalene/): the one page that owns local searches. Nearby
// towns are named on it, never given pages of their own (docs/content-guide.md).
export const LOCAL_PATH = "/coeur-dalene/";

// The local AI and tech events calendar (src/app/events/, data in src/content/events.json).
export const EVENTS_PATH = "/events/";

// The plain-English AI glossary (src/app/glossary/, data in src/content/glossary.json).
// Each term is an anchor on it: `${GLOSSARY_PATH}#<slug>`.
export const GLOSSARY_PATH = "/glossary/";

// The free tools index (src/app/tools/, listed in src/lib/tools.ts) and its tools.
export const TOOLS_PATH = "/tools/";
export const AI_COST_ESTIMATOR_PATH = "/tools/ai-cost-estimator/";
export const AI_TOOL_PICKER_PATH = "/tools/ai-tool-picker/";
