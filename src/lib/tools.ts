import { AI_COST_ESTIMATOR_PATH } from "@/lib/paths";

// The free tools listed on /tools/ (src/app/tools/page.tsx), in display order. A new tool
// adds its page under src/app/tools/, an entry here and its path to PATHS in sitemap.ts.
export type FreeTool = { path: string; name: string; description: string };

export const TOOLS: readonly FreeTool[] = [
  {
    path: AI_COST_ESTIMATOR_PATH,
    name: "AI cost estimator",
    description:
      "Estimate what ChatGPT, Claude and Microsoft Copilot business plans would cost your team each month, from each vendor's published list prices.",
  },
];
