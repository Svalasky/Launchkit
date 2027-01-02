import type { ProjectConfig } from "../types/project-config.ts";
import { CURRENT_SCHEMA_VERSION, projectConfigSchema } from "../config/project-schema.ts";

export const defaultProject: ProjectConfig = projectConfigSchema.parse({
  schemaVersion: CURRENT_SCHEMA_VERSION,
  projectName: "Northstar — Product launch",
  template: "minimalist",
  brand: {
    name: "Northstar",
    logoText: "northstar",
      copyright: "© 2025 Northstar. Built with intention.",
  },
  theme: {
    primary: "#233B35",
    background: "#F7F6F2",
    surface: "#FFFFFF",
    text: "#1D2522",
    secondaryText: "#737A75",
    border: "#E1E2DC",
    accent: "#B46C4A",
    fontFamily: "Manrope",
    headingScale: 1,
    bodyScale: 1,
    radius: 8,
    sectionSpacing: 96,
    buttonStyle: "solid",
  },
  hero: {
    eyebrow: "A calmer way to move forward",
    headline: "Make room for your next big idea.",
    description: "Northstar brings your plans, people, and progress into one considered workspace — so meaningful work can move without the noise.",
    primaryCta: { label: "Find your direction", url: "#pricing" },
      secondaryCta: { label: "Explore the details", url: "#features" },
  },
  features: [
    { id: "feature-focus", title: "Focus without friction", description: "Bring priorities into view and keep the important work moving, without another layer of busywork.", icon: "focus" },
    { id: "feature-clarity", title: "Clarity for the whole team", description: "Give everyone a shared picture of what matters, who owns it, and what happens next.", icon: "clarity" },
    { id: "feature-momentum", title: "Progress that feels natural", description: "Turn thoughtful plans into steady progress with a rhythm your team can sustain.", icon: "momentum" },
  ],
  socialProof: {
    title: "A little more clarity, trusted by thoughtful teams",
    brands: ["HOLLOWAY", "FIELDWORK", "MORNINGTIDE", "COMMONPLACE"],
  },
  pricing: [
    { id: "plan-starter", name: "Essentials", price: "$12", period: "per person / month", description: "A focused foundation for independent work and small teams.", features: ["Unlimited projects", "Shared team workspace", "Weekly progress notes"], ctaLabel: "Start with Essentials", highlighted: false },
    { id: "plan-team", name: "Collective", price: "$24", period: "per person / month", description: "More room for growing teams and ambitious plans.", features: ["Everything in Essentials", "Advanced planning views", "Priority team support", "Custom workspace roles"], ctaLabel: "Choose Collective", highlighted: true },
  ],
  testimonials: [
    { id: "quote-ada", name: "Ada Monroe", position: "Founder, Fieldwork Studio", content: "Northstar gave our team a shared sense of direction. We spend less time checking in and more time doing the work we set out to do." },
    { id: "quote-james", name: "James Okafor", position: "Product lead, Commonplace", content: "It feels considered in all the right ways. The clarity is immediate, and the tool never competes with the work itself." },
  ],
    faqs: [
    { id: "faq-setup", question: "How long does it take to get started?", answer: "Most teams create their first workspace in a few minutes. Start with a simple plan, invite your collaborators, and refine the details as you go." },
    { id: "faq-change", question: "Can we change our plan later?", answer: "Yes. You can move between plans as your needs change. Your projects and workspace history stay in place." },
    { id: "faq-cancel", question: "Is there a long-term commitment?", answer: "No. Plans are billed monthly, and you can cancel any time from your workspace settings." },
    ],
    assets: [],
    gallery: { enabled: false, items: [] },
  });
