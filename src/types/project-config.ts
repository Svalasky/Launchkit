export type TemplateId = "minimalist" | "modern-saas" | "creative-studio";
export type ButtonStyle = "solid" | "outline";

export interface CallToAction {
  label: string;
  url: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  ctaLabel: string;
  highlighted: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  position: string;
  content: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface ProjectConfig {
  schemaVersion: number;
  projectName: string;
  template: TemplateId;
  brand: {
    name: string;
    logoText: string;
    logoUrl?: string;
    copyright: string;
  };
  theme: {
    primary: string;
    background: string;
    surface: string;
    text: string;
    secondaryText: string;
    border: string;
    accent: string;
    fontFamily: string;
    headingScale: number;
    bodyScale: number;
    radius: number;
    sectionSpacing: number;
    buttonStyle: ButtonStyle;
  };
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryCta: CallToAction;
    secondaryCta?: CallToAction;
  };
  features: FeatureItem[];
  socialProof: { title: string; brands: string[] };
  pricing: PricingPlan[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
}
