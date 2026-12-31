"use client";

import { useProjectStore } from "@/store/project-store";
import { useEditorStore } from "@/store/editor-store";
import { EditorGroup, Field, PanelHeading, SelectInput, TextArea, TextInput, AddButton, RemoveButton } from "@/components/editor/editor-fields";
import type { FAQItem, PricingPlan, TemplateId, Testimonial } from "@/types/project-config";

const templates: { id: TemplateId; name: string; description: string; thumbnail: string }[] = [
  { id: "minimalist", name: "Minimalist", description: "Spacious, restrained, and typography-led.", thumbnail: "minimal" },
  { id: "modern-saas", name: "Modern SaaS", description: "Product-focused with clear conversion hierarchy.", thumbnail: "saas" },
  { id: "creative-studio", name: "Creative Studio", description: "Expressive editorial composition for studios.", thumbnail: "studio" },
];

export function EditorPanel() {
  const config = useProjectStore((state) => state.config);
  const panel = useEditorStore((state) => state.activePanel);
  const updateProjectName = useProjectStore((state) => state.updateProjectName);
  const updateBrand = useProjectStore((state) => state.updateBrand);
  const updateHero = useProjectStore((state) => state.updateHero);
  const updateTheme = useProjectStore((state) => state.updateTheme);
  const setTemplate = useProjectStore((state) => state.setTemplate);
  const updateSocialProof = useProjectStore((state) => state.updateSocialProof);
  const updateFeature = useProjectStore((state) => state.updateFeature);
  const addFeature = useProjectStore((state) => state.addFeature);
  const removeFeature = useProjectStore((state) => state.removeFeature);
  const addPricingPlan = useProjectStore((state) => state.addPricingPlan);
  const removePricingPlan = useProjectStore((state) => state.removePricingPlan);
  const addPricingFeature = useProjectStore((state) => state.addPricingFeature);
  const updatePricingFeature = useProjectStore((state) => state.updatePricingFeature);
  const removePricingFeature = useProjectStore((state) => state.removePricingFeature);
  const addTestimonial = useProjectStore((state) => state.addTestimonial);
  const removeTestimonial = useProjectStore((state) => state.removeTestimonial);
  const addFaq = useProjectStore((state) => state.addFaq);
  const removeFaq = useProjectStore((state) => state.removeFaq);

  switch (panel) {
    case "general":
      return <><PanelHeading title="General" description="Choose a starting composition, then name your project." /><EditorGroup title="Template"><div className="template-card-list" role="group" aria-label="Choose a template">{templates.map((template) => <button aria-pressed={config.template === template.id} className={`template-card ${config.template === template.id ? "is-selected" : ""}`} data-template={template.id} key={template.id} onClick={() => setTemplate(template.id)} type="button"><span aria-hidden="true" className={`template-card-thumbnail template-card-thumbnail-${template.thumbnail}`}><i /><b /><em /></span><span className="template-card-copy"><strong>{template.name}</strong><span>{template.description}</span></span><span aria-hidden="true" className="template-card-check">✓</span></button>)}</div></EditorGroup><EditorGroup title="Project"><Field label="Project name"><TextInput maxLength={80} value={config.projectName} onChange={(event) => updateProjectName(event.target.value)} /></Field></EditorGroup><EditorGroup title="Brand"><Field label="Brand name"><TextInput maxLength={80} value={config.brand.name} onChange={(event) => updateBrand({ name: event.target.value })} /></Field><Field label="Logo text"><TextInput maxLength={24} value={config.brand.logoText} onChange={(event) => updateBrand({ logoText: event.target.value })} /></Field><Field label="Logo URL" hint="Optional. Use HTTPS or a safe relative URL."><TextInput type="url" maxLength={2048} value={config.brand.logoUrl ?? ""} onChange={(event) => updateBrand({ logoUrl: event.target.value || undefined })} /></Field><Field label="Copyright"><TextInput maxLength={160} value={config.brand.copyright} onChange={(event) => updateBrand({ copyright: event.target.value })} /></Field></EditorGroup></>;
    case "hero":
      return <><PanelHeading title="Hero" description="Set the first impression and primary action." /><EditorGroup title="Introduction"><Field label="Eyebrow"><TextInput maxLength={80} value={config.hero.eyebrow} onChange={(event) => updateHero({ eyebrow: event.target.value })} /></Field><Field label="Headline"><TextArea maxLength={180} rows={3} value={config.hero.headline} onChange={(event) => updateHero({ headline: event.target.value })} /></Field><Field label="Description"><TextArea maxLength={600} rows={5} value={config.hero.description} onChange={(event) => updateHero({ description: event.target.value })} /></Field></EditorGroup><EditorGroup title="Primary action"><Field label="Button label"><TextInput maxLength={60} value={config.hero.primaryCta.label} onChange={(event) => updateHero({ primaryCta: { ...config.hero.primaryCta, label: event.target.value } })} /></Field><Field label="Destination"><TextInput maxLength={2048} value={config.hero.primaryCta.url} onChange={(event) => updateHero({ primaryCta: { ...config.hero.primaryCta, url: event.target.value } })} /></Field></EditorGroup><EditorGroup title="Secondary action"><Field label="Button label"><TextInput maxLength={60} value={config.hero.secondaryCta?.label ?? ""} onChange={(event) => updateHero({ secondaryCta: { label: event.target.value, url: config.hero.secondaryCta?.url ?? "#features" } })} /></Field><Field label="Destination"><TextInput maxLength={2048} value={config.hero.secondaryCta?.url ?? ""} onChange={(event) => updateHero({ secondaryCta: { label: config.hero.secondaryCta?.label ?? "Explore more", url: event.target.value } })} /></Field></EditorGroup></>;
    case "features":
      return <><PanelHeading title="Features" description="Explain the practical value of your product." />{config.features.map((feature, index) => <ItemGroup key={feature.id} title={`Feature ${String(index + 1).padStart(2, "0")}`} onRemove={() => removeFeature(feature.id)} disabled={config.features.length <= 1}><Field label="Title"><TextInput maxLength={80} value={feature.title} onChange={(event) => updateFeature(feature.id, { title: event.target.value })} /></Field><Field label="Description"><TextArea maxLength={300} rows={3} value={feature.description} onChange={(event) => updateFeature(feature.id, { description: event.target.value })} /></Field><Field label="Icon identifier"><TextInput maxLength={40} value={feature.icon} onChange={(event) => updateFeature(feature.id, { icon: event.target.value })} /></Field><RemoveButton label="Remove feature" onClick={() => removeFeature(feature.id)} /></ItemGroup>)}<AddButton onClick={addFeature}>Add feature</AddButton></>;
    case "socialProof":
      return <><PanelHeading title="Social proof" description="Show the teams and people who trust your work." /><EditorGroup title="Trusted by"><Field label="Section heading"><TextInput maxLength={100} value={config.socialProof.title} onChange={(event) => updateSocialProof({ title: event.target.value })} /></Field>{config.socialProof.brands.map((brand, index) => <Field key={`brand-${index}`} label={`Brand ${String(index + 1).padStart(2, "0")}`}><div className="editor-inline-control"><TextInput maxLength={48} value={brand} onChange={(event) => { const brands = [...config.socialProof.brands]; brands[index] = event.target.value; updateSocialProof({ brands }); }} /><RemoveButton label="Remove" onClick={() => updateSocialProof({ brands: config.socialProof.brands.filter((_, itemIndex) => itemIndex !== index) })} /></div></Field>)}<AddButton onClick={() => updateSocialProof({ brands: [...config.socialProof.brands, "NEW BRAND"] })}>Add brand</AddButton></EditorGroup></>;
    case "pricing":
      return <><PanelHeading title="Pricing" description="Shape plans around the value you offer." />{config.pricing.map((plan, index) => <ItemGroup key={plan.id} title={`Plan ${String(index + 1).padStart(2, "0")}`} onRemove={() => removePricingPlan(plan.id)} disabled={config.pricing.length <= 1}><PricingFields plan={plan} /><Field label="Plan features"><div className="editor-list-fields">{plan.features.map((feature, featureIndex) => <div className="editor-inline-control" key={`${plan.id}-${featureIndex}`}><TextInput maxLength={100} value={feature} onChange={(event) => updatePricingFeature(plan.id, featureIndex, event.target.value)} /><RemoveButton label="Remove" onClick={() => removePricingFeature(plan.id, featureIndex)} /></div>)}<AddButton onClick={() => addPricingFeature(plan.id)}>Add plan feature</AddButton></div></Field></ItemGroup>)}<AddButton onClick={addPricingPlan}>Add pricing plan</AddButton></>;
    case "testimonials":
      return <><PanelHeading title="Testimonials" description="Let a customer describe the difference." />{config.testimonials.map((item, index) => <ItemGroup key={item.id} title={`Testimonial ${String(index + 1).padStart(2, "0")}`} onRemove={() => removeTestimonial(item.id)} disabled={config.testimonials.length <= 1}><TestimonialFields item={item} /></ItemGroup>)}<AddButton onClick={addTestimonial}>Add testimonial</AddButton></>;
    case "faq":
      return <><PanelHeading title="FAQ" description="Answer the questions customers ask most." />{config.faqs.map((item, index) => <ItemGroup key={item.id} title={`Question ${String(index + 1).padStart(2, "0")}`} onRemove={() => removeFaq(item.id)} disabled={config.faqs.length <= 1}><FaqFields item={item} /></ItemGroup>)}<AddButton onClick={addFaq}>Add question</AddButton></>;
    case "theme":
      return <><PanelHeading title="Theme" description="Tune the visual language across every template." /><EditorGroup title="Color palette"><ColorField label="Primary" value={config.theme.primary} onChange={(primary) => updateTheme({ primary })} /><ColorField label="Background" value={config.theme.background} onChange={(background) => updateTheme({ background })} /><ColorField label="Surface" value={config.theme.surface} onChange={(surface) => updateTheme({ surface })} /><ColorField label="Text" value={config.theme.text} onChange={(text) => updateTheme({ text })} /><ColorField label="Secondary text" value={config.theme.secondaryText} onChange={(secondaryText) => updateTheme({ secondaryText })} /><ColorField label="Border" value={config.theme.border} onChange={(border) => updateTheme({ border })} /><ColorField label="Accent" value={config.theme.accent} onChange={(accent) => updateTheme({ accent })} /></EditorGroup><EditorGroup title="Typography"><Field label="Font preset"><SelectInput value={config.theme.fontFamily} onChange={(event) => updateTheme({ fontFamily: event.target.value })}><option>Manrope</option><option>Arial</option><option>Georgia</option><option>system-ui</option></SelectInput></Field><Field label="Heading scale"><TextInput type="number" min={0.8} max={1.4} step={0.05} value={config.theme.headingScale} onChange={(event) => updateTheme({ headingScale: Number(event.target.value) })} /></Field><Field label="Body scale"><TextInput type="number" min={0.85} max={1.25} step={0.05} value={config.theme.bodyScale} onChange={(event) => updateTheme({ bodyScale: Number(event.target.value) })} /></Field></EditorGroup><EditorGroup title="Details"><Field label="Button style"><SelectInput value={config.theme.buttonStyle} onChange={(event) => updateTheme({ buttonStyle: event.target.value as typeof config.theme.buttonStyle })}><option value="solid">Solid</option><option value="outline">Outline</option></SelectInput></Field><Field label="Corner radius (px)"><TextInput type="number" min={0} max={24} step={1} value={config.theme.radius} onChange={(event) => updateTheme({ radius: Number(event.target.value) })} /></Field><Field label="Section spacing (px)"><TextInput type="number" min={32} max={160} step={4} value={config.theme.sectionSpacing} onChange={(event) => updateTheme({ sectionSpacing: Number(event.target.value) })} /></Field></EditorGroup></>;
  }
}

function ItemGroup({ title, onRemove, disabled, children }: { title: string; onRemove: () => void; disabled: boolean; children: React.ReactNode }) {
  return <section className="editor-item-group"><header><h3>{title}</h3>{!disabled && <RemoveButton label="Remove" onClick={onRemove} />}</header><div className="editor-group-fields">{children}</div></section>;
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <Field label={label}><div className="editor-color-control"><input aria-label={`${label} color picker`} type="color" value={/^#[\da-f]{6}$/i.test(value) ? value : "#777A73"} onChange={(event) => onChange(event.target.value)} /><TextInput aria-label={`${label} hex value`} pattern="^#(?:[\da-fA-F]{3}|[\da-fA-F]{6})$" value={value} onChange={(event) => onChange(event.target.value)} /></div></Field>;
}

function PricingFields({ plan }: { plan: PricingPlan }) {
  const updatePricingPlan = useProjectStore((state) => state.updatePricingPlan);
  return <><Field label="Plan name"><TextInput maxLength={60} value={plan.name} onChange={(event) => updatePricingPlan(plan.id, { name: event.target.value })} /></Field><div className="editor-two-columns"><Field label="Price"><TextInput maxLength={24} value={plan.price} onChange={(event) => updatePricingPlan(plan.id, { price: event.target.value })} /></Field><Field label="Billing period"><TextInput maxLength={32} value={plan.period} onChange={(event) => updatePricingPlan(plan.id, { period: event.target.value })} /></Field></div><Field label="Description"><TextArea maxLength={180} rows={3} value={plan.description} onChange={(event) => updatePricingPlan(plan.id, { description: event.target.value })} /></Field><Field label="Action label"><TextInput maxLength={60} value={plan.ctaLabel} onChange={(event) => updatePricingPlan(plan.id, { ctaLabel: event.target.value })} /></Field><label className="editor-checkbox"><input type="checkbox" checked={plan.highlighted} onChange={(event) => updatePricingPlan(plan.id, { highlighted: event.target.checked })} />Highlight this plan</label></>;
}

function TestimonialFields({ item }: { item: Testimonial }) {
  const updateTestimonial = useProjectStore((state) => state.updateTestimonial);
  return <><Field label="Customer name"><TextInput maxLength={80} value={item.name} onChange={(event) => updateTestimonial(item.id, { name: event.target.value })} /></Field><Field label="Position"><TextInput maxLength={100} value={item.position} onChange={(event) => updateTestimonial(item.id, { position: event.target.value })} /></Field><Field label="Quote"><TextArea maxLength={500} rows={5} value={item.content} onChange={(event) => updateTestimonial(item.id, { content: event.target.value })} /></Field></>;
}

function FaqFields({ item }: { item: FAQItem }) {
  const updateFaq = useProjectStore((state) => state.updateFaq);
  return <><Field label="Question"><TextInput maxLength={180} value={item.question} onChange={(event) => updateFaq(item.id, { question: event.target.value })} /></Field><Field label="Answer"><TextArea maxLength={600} rows={4} value={item.answer} onChange={(event) => updateFaq(item.id, { answer: event.target.value })} /></Field></>;
}
