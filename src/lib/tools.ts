import { AI_COST_ESTIMATOR_PATH, AI_TOOL_PICKER_PATH } from "@/lib/paths";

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
  {
    path: AI_TOOL_PICKER_PATH,
    name: "AI tool picker",
    description:
      "Answer four questions about the job, the software you already use, your budget and your data, and get one to three AI tools to start with, each with a sourced reason.",
  },
];
