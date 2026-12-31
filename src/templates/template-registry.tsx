import type { ComponentType } from "react";
import type { ProjectConfig, TemplateId } from "@/types/project-config";
import { CreativeStudioTemplate } from "@/templates/creative-studio/creative-studio-template";
import { MinimalistTemplate } from "@/templates/minimalist/minimalist-template";
import { ModernSaasTemplate } from "@/templates/modern-saas/modern-saas-template";

type TemplateComponent = ComponentType<{ config: ProjectConfig }>;

export const templateRegistry = {
  minimalist: MinimalistTemplate,
  "modern-saas": ModernSaasTemplate,
  "creative-studio": CreativeStudioTemplate,
} satisfies Record<TemplateId, TemplateComponent>;

export function WebsiteRenderer({ config }: { config: ProjectConfig }) {
  const Template = templateRegistry[config.template];
  return <Template config={config} />;
}
