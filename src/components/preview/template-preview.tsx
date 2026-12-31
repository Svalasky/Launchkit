import type { ProjectConfig } from "@/types/project-config";
import { WebsiteRenderer } from "@/templates/template-registry";
import type { CSSProperties } from "react";

export function TemplatePreview({ config }: { config: ProjectConfig }) {
  return <div className="template-preview" style={{ "--site-primary": config.theme.primary, "--site-background": config.theme.background, "--site-surface": config.theme.surface, "--site-text": config.theme.text, "--site-muted": config.theme.secondaryText, "--site-border": config.theme.border, "--site-accent": config.theme.accent, "--site-font": config.theme.fontFamily, "--site-radius": `${config.theme.radius}px`, "--site-section-space": `${config.theme.sectionSpacing}px`, "--site-heading-scale": config.theme.headingScale, "--site-body-scale": config.theme.bodyScale } as CSSProperties}>
    <WebsiteRenderer config={config} />
  </div>;
}
