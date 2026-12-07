import type { LucideIcon } from "lucide-react";
import {
  Bot,
  Clapperboard,
  Cloud,
  Code2,
  Database,
  Megaphone,
  Network,
  PenLine,
  Search,
  Share2,
  Smartphone,
  Target,
  Workflow,
  Wrench,
  Zap,
} from "lucide-react";
import type { TopicSlug } from "@/lib/blog-topics";

// The homepage's services (src/components/sections/Services.tsx): three groups, each
// with its cards and the blog hubs that cover it. This is the list of what Appropos
// offers; the content guide's "What we cover" section (docs/content-guide.md) maps each
// group to its specialization areas, and changes to either go through Jeff.
//
// Copy rules (docs/content-guide.md): plain and specific, say what Appropos does, no
// outcome claims, numbers or superlatives.

export type Service = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type ServiceGroup = {
  // Anchor id on the homepage (`/#<id>`).
  id: string;
  title: string;
  // One answer-first sentence under the group heading.
  intro: string;
  services: Service[];
  // Hub slugs from the topic registry; names and paths come from there.
  hubs: TopicSlug[];
};

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: "ai-agents-automation",
    title: "AI agents & automation",
    intro:
      "We design, build and run AI agents and AI-automated workflows that work with the tools and data your business already uses.",
    services: [
      {
        icon: Network,
        title: "AI Orchestration",
        description:
          "Multi-model and multi-agent systems that route tasks between models, call your tools and data, and log each step so the work can be checked.",
      },
      {
        icon: Bot,
        title: "AI Assistants & Agents",
        description:
          "Custom chat assistants and agents for support, sales and internal operations, grounded in your data and connected to your systems.",
      },
      {
        icon: Workflow,
        title: "Intelligent Automation",
        description:
          "AI-powered workflows for repetitive work such as triage, data entry, reporting and approvals, with a person signing off where it matters.",
      },
    ],
    hubs: ["ai-agents", "ai-automation", "ai-models"],
  },
  {
    id: "software-cloud",
    title: "Software & cloud",
    intro:
      "We build, deploy and maintain custom web apps, mobile apps and the APIs, cloud infrastructure and data pipelines behind them.",
    services: [
      {
        icon: Code2,
        title: "Web Development",
        description:
          "Custom web applications built with modern frameworks such as React, Next.js and Node.js.",
      },
      {
        icon: Smartphone,
        title: "Mobile Apps",
        description:
          "Native and cross-platform mobile apps for iOS and Android, using React Native or Flutter.",
      },
      {
        icon: Zap,
        title: "API Development",
        description:
          "REST and GraphQL APIs that connect your apps, partners and AI tools to your data, with authentication and documentation.",
      },
      {
        icon: Cloud,
        title: "Cloud Architecture & Deployment",
        description:
          "Cloud architecture and deployment on AWS, Azure and GCP, with automated build and release (CI/CD) pipelines.",
      },
      {
        icon: Wrench,
        title: "Software Maintenance & Support",
        description:
          "Updates, security patches, monitoring and fixes for software after launch.",
      },
      {
        icon: Database,
        title: "Data Engineering",
        description:
          "Data pipelines, databases and reporting that bring data from your systems together in one place.",
      },
    ],
    hubs: ["software-development", "app-development"],
  },
  {
    id: "ai-marketing-growth",
    title: "AI marketing & growth",
    intro:
      "We produce content and run marketing for clients, using AI tools for assets, video, ads, search and lead generation, with a person reviewing the work.",
    services: [
      {
        icon: Clapperboard,
        title: "AI Content & Video Production",
        description:
          "Images, graphics and short videos created and edited with AI tools, reviewed by a person and kept on-brand.",
      },
      {
        icon: Share2,
        title: "Social Media Management",
        description:
          "Planning, writing and scheduling posts across your social media accounts.",
      },
      {
        icon: Megaphone,
        title: "Paid Ads",
        description:
          "Setting up and managing ad campaigns on search and social platforms, from targeting and copy to budgets and reporting.",
      },
      {
        icon: Search,
        title: "SEO & AEO",
        description:
          "Search engine and answer engine optimization: site structure, content and structured data so search engines and AI assistants can find and cite you.",
      },
      {
        icon: PenLine,
        title: "Content Writing",
        description:
          "Blog posts, web pages, emails and product content drafted with AI help, fact-checked and edited by a person.",
      },
      {
        icon: Target,
        title: "Lead Generation",
        description:
          "Landing pages, forms, follow-up emails and CRM connections that capture inquiries and route them to your team.",
      },
    ],
    hubs: ["ai-content", "ai-growth"],
  },
];
