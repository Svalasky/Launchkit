import { create } from "zustand";
import { projectConfigSchema } from "@/config/project-schema";
import { defaultProject } from "@/data/default-project";
import type { FAQItem, FeatureItem, PricingPlan, ProjectConfig, TemplateId, Testimonial } from "@/types/project-config";

interface ProjectActions {
  hydrateProject: (config: ProjectConfig) => void;
  resetProject: () => void;
  updateProjectName: (projectName: string) => void;
  updateBrand: (patch: Partial<ProjectConfig["brand"]>) => void;
  updateHero: (patch: Partial<ProjectConfig["hero"]>) => void;
  updateTheme: (patch: Partial<ProjectConfig["theme"]>) => void;
  setTemplate: (template: TemplateId) => void;
  updateSocialProof: (patch: Partial<ProjectConfig["socialProof"]>) => void;
  updateFeature: (id: string, patch: Partial<Omit<FeatureItem, "id">>) => void;
  addFeature: () => void;
  removeFeature: (id: string) => void;
  updatePricingPlan: (id: string, patch: Partial<Omit<PricingPlan, "id">>) => void;
  addPricingPlan: () => void;
  removePricingPlan: (id: string) => void;
  addPricingFeature: (id: string) => void;
  updatePricingFeature: (id: string, index: number, value: string) => void;
  removePricingFeature: (id: string, index: number) => void;
  updateTestimonial: (id: string, patch: Partial<Omit<Testimonial, "id">>) => void;
  addTestimonial: () => void;
  removeTestimonial: (id: string) => void;
  updateFaq: (id: string, patch: Partial<Omit<FAQItem, "id">>) => void;
  addFaq: () => void;
  removeFaq: (id: string) => void;
}

type ProjectStore = { config: ProjectConfig } & ProjectActions;

const makeId = (prefix: string) => `${prefix}-${globalThis.crypto.randomUUID()}`;

export const useProjectStore = create<ProjectStore>((set) => ({
  config: structuredClone(defaultProject),
  hydrateProject: (config) => set({ config }),
  resetProject: () => set({ config: structuredClone(defaultProject) }),
  updateProjectName: (projectName) => set((state) => ({ config: { ...state.config, projectName } })),
  updateBrand: (patch) => set((state) => ({ config: { ...state.config, brand: { ...state.config.brand, ...patch } } })),
  updateHero: (patch) => set((state) => ({ config: { ...state.config, hero: { ...state.config.hero, ...patch } } })),
  updateTheme: (patch) => set((state) => ({ config: { ...state.config, theme: { ...state.config.theme, ...patch } } })),
  setTemplate: (template) => set((state) => ({ config: { ...state.config, template } })),
  updateSocialProof: (patch) => set((state) => ({ config: { ...state.config, socialProof: { ...state.config.socialProof, ...patch } } })),
  updateFeature: (id, patch) => set((state) => ({ config: { ...state.config, features: state.config.features.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addFeature: () => set((state) => state.config.features.length >= 12 ? state : ({ config: { ...state.config, features: [...state.config.features, { id: makeId("feature"), title: "New feature", description: "Describe what makes this valuable.", icon: "spark" }] } })),
  removeFeature: (id) => set((state) => state.config.features.length <= 1 ? state : ({ config: { ...state.config, features: state.config.features.filter((item) => item.id !== id) } })),
  updatePricingPlan: (id, patch) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addPricingPlan: () => set((state) => state.config.pricing.length >= 6 ? state : ({ config: { ...state.config, pricing: [...state.config.pricing, { id: makeId("plan"), name: "New plan", price: "$0", period: "per month", description: "A clear starting point for your customers.", features: ["Add a plan feature"], ctaLabel: "Get started", highlighted: false }] } })),
  removePricingPlan: (id) => set((state) => state.config.pricing.length <= 1 ? state : ({ config: { ...state.config, pricing: state.config.pricing.filter((item) => item.id !== id) } })),
  addPricingFeature: (id) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id && plan.features.length < 12 ? { ...plan, features: [...plan.features, "Add a plan feature"] } : plan) } })),
  updatePricingFeature: (id, index, value) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id ? { ...plan, features: plan.features.map((item, itemIndex) => itemIndex === index ? value : item) } : plan) } })),
  removePricingFeature: (id, index) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id && plan.features.length > 1 ? { ...plan, features: plan.features.filter((_, itemIndex) => itemIndex !== index) } : plan) } })),
  updateTestimonial: (id, patch) => set((state) => ({ config: { ...state.config, testimonials: state.config.testimonials.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addTestimonial: () => set((state) => state.config.testimonials.length >= 12 ? state : ({ config: { ...state.config, testimonials: [...state.config.testimonials, { id: makeId("quote"), name: "Customer name", position: "Role, Company", content: "Share a thoughtful customer reflection here." }] } })),
  removeTestimonial: (id) => set((state) => state.config.testimonials.length <= 1 ? state : ({ config: { ...state.config, testimonials: state.config.testimonials.filter((item) => item.id !== id) } })),
  updateFaq: (id, patch) => set((state) => ({ config: { ...state.config, faqs: state.config.faqs.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addFaq: () => set((state) => state.config.faqs.length >= 20 ? state : ({ config: { ...state.config, faqs: [...state.config.faqs, { id: makeId("faq"), question: "Add a customer question", answer: "Write a clear and helpful answer." }] } })),
  removeFaq: (id) => set((state) => state.config.faqs.length <= 1 ? state : ({ config: { ...state.config, faqs: state.config.faqs.filter((item) => item.id !== id) } })),
}));

export function validateCurrentProject() {
  return projectConfigSchema.safeParse(useProjectStore.getState().config);
}
