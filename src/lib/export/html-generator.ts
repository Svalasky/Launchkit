import type { ProjectConfig, TemplateId } from "../../types/project-config.ts";
import { escapeHtml, safeImageUrl, safeUrl } from "./escape.ts";

function assetPath(config: ProjectConfig, id?: string): string | undefined {
  const asset = config.assets.find((item) => item.id === id);
  if (!asset) return undefined;
  return `asset:${asset.id}`;
}

function brand(config: ProjectConfig): string {
  const local = assetPath(config, config.brand.logoAssetId);
  const mark = local
    ? `<img class="brand-logo" src="${escapeHtml(local)}" alt="${escapeHtml(config.brand.name)} logo">`
    : config.brand.logoUrl
      ? `<img class="brand-logo" src="${safeImageUrl(config.brand.logoUrl) ?? "#"}" alt="${escapeHtml(config.brand.name)} logo">`
    : `<span class="brand-wordmark">${escapeHtml(config.brand.logoText)}</span>`;
  return `<a class="brand" href="#top" aria-label="${escapeHtml(config.brand.name)} home">${mark}</a>`;
}

function nav(config: ProjectConfig, studio = false): string {
  const links = studio
    ? [["#features", "Our thinking"], ["#pricing", "Work with us"], ["#faq", "Notes"]]
    : [["#features", "Product"], ["#pricing", "Pricing"], ["#faq", "FAQ"]];
  return `<nav class="site-nav" id="site-nav" aria-label="Main navigation">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}</nav>`;
}

function header(config: ProjectConfig, template: TemplateId): string {
  const studio = template === "creative-studio";
  const headerContent = `${brand(config)}${studio ? `<span class="studio-note">Independent by nature.<br>Clear by design.</span>` : ""}${nav(config, studio)}${template === "modern-saas" ? `<a class="button button-primary header-cta" href="${safeUrl(config.hero.primaryCta.url)}">Get started <span aria-hidden="true">↗</span></a>` : ""}<button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false"><span class="menu-toggle-label">Menu</span><span aria-hidden="true">☰</span></button>`;
  return `<header class="site-header">${headerContent}</header>`;
}

function socialProof(config: ProjectConfig, studio = false): string {
  return `<section class="proof${studio ? " studio-proof" : ""}" aria-label="Trusted by"><p class="proof-title">${escapeHtml(config.socialProof.title)}</p><div class="brand-list">${config.socialProof.brands.map((name) => `<span>${escapeHtml(name)}</span>`).join("")}</div></section>`;
}

function features(config: ProjectConfig, numbered = false): string {
  return `<section class="section features-section" id="features"><div class="section-heading"><p class="eyebrow">A more considered way to work</p><h2>Space for what matters.</h2></div><div class="${numbered ? "feature-list" : "feature-grid"}">${config.features.map((feature, index) => `<article class="feature"><span class="feature-index">${numbered ? String(index + 1).padStart(2, "0") : escapeHtml(feature.icon)}</span>${assetPath(config, feature.imageAssetId) ? `<img class="feature-image" src="${assetPath(config, feature.imageAssetId)}" alt="${escapeHtml(feature.title)}">` : ""}<h3>${escapeHtml(feature.title)}</h3><p>${escapeHtml(feature.description)}</p></article>`).join("")}</div></section>`;
}

function carousel(config: ProjectConfig, ids: string[], label: string, titles: Map<string, { title?: string; caption?: string }> = new Map()): string {
  if (!ids.length) return "";
  const slides = ids.map((id, index) => {
    const path = assetPath(config, id);
    if (!path) return "";
    const text = titles.get(id);
    return `<figure class="image-slide${index === 0 ? " is-active" : ""}"${index ? " hidden" : ""}><img src="${path}" alt="${escapeHtml(text?.title || label)}">${text?.title || text?.caption ? `<figcaption>${text.title ? `<strong>${escapeHtml(text.title)}</strong>` : ""}${text.caption ? `<span>${escapeHtml(text.caption)}</span>` : ""}</figcaption>` : ""}</figure>`;
  }).join("");
  if (!slides) return "";
  return `<section class="image-carousel" aria-label="${escapeHtml(label)}" data-carousel><div class="image-carousel-slides">${slides}</div>${ids.length > 1 ? `<div class="image-carousel-controls"><button type="button" data-carousel-prev aria-label="Previous image">Previous</button>${ids.map((_, index) => `<button type="button" data-carousel-dot="${index}" aria-label="Show image ${index + 1}"${index === 0 ? " aria-current=\"true\"" : ""}></button>`).join("")}<button type="button" data-carousel-next aria-label="Next image">Next</button></div>` : ""}</section>`;
}

function projectImages(config: ProjectConfig): string {
  const hero = carousel(config, config.hero.imageAssetIds, "Hero images");
  const gallery = config.gallery.enabled ? carousel(config, config.gallery.items.map((item) => item.assetId), "Project gallery", new Map(config.gallery.items.map((item) => [item.assetId, item]))) : "";
  return `${hero}${gallery}`;
}

function pricingCards(config: ProjectConfig): string {
  return config.pricing.map((plan) => `<article class="price-card${plan.highlighted ? " is-highlighted" : ""}"><p class="price-name">${escapeHtml(plan.name)}${plan.highlighted ? `<span class="recommended">MOST POPULAR</span>` : ""}</p><p class="price-amount">${escapeHtml(plan.price)}<span> / ${escapeHtml(plan.period)}</span></p><p class="price-description">${escapeHtml(plan.description)}</p><a class="button ${plan.highlighted ? "button-primary" : "button-secondary"}" href="#contact">${escapeHtml(plan.ctaLabel)} <span aria-hidden="true">↗</span></a><ul>${plan.features.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></article>`).join("");
}

function pricing(config: ProjectConfig): string {
  return `<section class="section pricing-section" id="pricing"><div class="section-heading"><p class="eyebrow">Clear plans, no surprises</p><h2>Everything your team needs to move.</h2><p>Start with what fits today. Make room for more when you’re ready.</p></div><div class="price-grid">${pricingCards(config)}</div></section>`;
}

function testimonials(config: ProjectConfig): string {
  return config.testimonials.map((quote) => `<section class="testimonial" aria-label="Customer testimonial"><blockquote>“${escapeHtml(quote.content)}”</blockquote><p><strong>${escapeHtml(quote.name)}</strong><span>${escapeHtml(quote.position)}</span></p></section>`).join("");
}

function faq(config: ProjectConfig): string {
  return `<section class="section faq-section" id="faq"><div class="section-heading"><p class="eyebrow">A few details</p><h2>Good to know.</h2></div><div class="faq-list">${config.faqs.map((item) => `<details class="faq-item"><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("")}</div></section>`;
}

function footer(config: ProjectConfig): string {
  const copyright = config.brand.copyright.replace(/(©\s*)(?:19|20)\d{2}/, `$1${new Date().getFullYear()}`);
  return `<footer class="site-footer" id="contact">${brand(config)}<span>${escapeHtml(copyright)}</span></footer>`;
}

function minimalist(config: ProjectConfig): string {
  const secondary = config.hero.secondaryCta
    ? `<a class="text-link" href="${safeUrl(config.hero.secondaryCta.url)}">${escapeHtml(config.hero.secondaryCta.label)}</a>` : "";
  const simplePlans = config.pricing.map((plan) => `<article><div><h3>${escapeHtml(plan.name)}</h3><p>${escapeHtml(plan.description)}</p></div><strong>${escapeHtml(plan.price)}<span> / ${escapeHtml(plan.period)}</span></strong></article>`).join("");
  return `<main class="site site-minimal" id="top">${header(config, "minimalist")}<section class="minimal-hero"><p class="eyebrow">${escapeHtml(config.hero.eyebrow)}</p><h1>${escapeHtml(config.hero.headline)}</h1><p class="hero-description">${escapeHtml(config.hero.description)}</p><div class="hero-actions"><a class="button button-primary" href="${safeUrl(config.hero.primaryCta.url)}">${escapeHtml(config.hero.primaryCta.label)} <span aria-hidden="true">↗</span></a>${secondary}</div><div class="minimal-ornament" aria-hidden="true"><i></i><i></i><i></i></div></section>${projectImages(config)}${socialProof(config)}${features(config, true)}${testimonials(config)}<section class="minimal-pricing-intro" id="pricing"><p class="eyebrow">Room to grow</p><h2>Simple plans.<br>Thoughtful progress.</h2><a class="text-link" href="#faq">See what fits your work <span aria-hidden="true">↗</span></a></section><section class="minimal-price-lines">${simplePlans}</section>${faq(config)}${footer(config)}</main>`;
}

function productMockup(config: ProjectConfig): string {
  return `<div class="product-mockup" role="img" aria-label="Illustration of ${escapeHtml(config.brand.name)} project dashboard"><div class="mockup-top"><span>${escapeHtml(config.brand.name)} / Overview</span><span class="mockup-avatar">N</span></div><div class="mockup-body"><div class="mockup-sidebar" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="mockup-content"><strong>Good morning, team <span>✳</span></strong><small>Here’s where your focus is today.</small><div class="mockup-stats"><div><small>Team momentum</small><b>On track <i>↗ 12%</i></b></div><div><small>Open priorities</small><b>08 <i>this week</i></b></div></div><p><i>✓</i> Shape the Q3 direction <small>Today</small></p><p><i>✓</i> Share customer learnings <small>Tomorrow</small></p><p><i></i> Review launch milestones <small>Friday</small></p></div></div></div>`;
}

function modernSaas(config: ProjectConfig): string {
  const secondary = config.hero.secondaryCta ? `<a class="text-link" href="${safeUrl(config.hero.secondaryCta.url)}">${escapeHtml(config.hero.secondaryCta.label)}</a>` : "";
  return `<main class="site site-saas" id="top">${header(config, "modern-saas")}<section class="saas-hero"><div class="saas-copy"><p class="eyebrow"><i></i>${escapeHtml(config.hero.eyebrow)}</p><h1>${escapeHtml(config.hero.headline)}</h1><p class="hero-description">${escapeHtml(config.hero.description)}</p><div class="hero-actions"><a class="button button-primary" href="${safeUrl(config.hero.primaryCta.url)}">${escapeHtml(config.hero.primaryCta.label)} <span aria-hidden="true">↗</span></a>${secondary}</div><small>No credit card required · Set up in minutes</small></div>${productMockup(config)}</section>${projectImages(config)}${socialProof(config)}${features(config)}<div class="saas-testimonials">${testimonials(config)}</div>${pricing(config)}${faq(config)}${footer(config)}</main>`;
}

function creativeStudio(config: ProjectConfig): string {
  const studioFeatures = config.features.map((feature, index) => `<article><span>${String(index + 1).padStart(2, "0")}</span><div><h3>${escapeHtml(feature.title)}</h3><p>${escapeHtml(feature.description)}</p></div><b aria-hidden="true">↗</b></article>`).join("");
  const studioPlans = config.pricing.map((plan) => `<article><span>${escapeHtml(plan.name)}</span><div><strong>${escapeHtml(plan.price)}</strong><small>${escapeHtml(plan.period)}</small></div><p>${escapeHtml(plan.description)}</p><a href="#contact" aria-label="${escapeHtml(plan.ctaLabel)} for ${escapeHtml(plan.name)}">${escapeHtml(plan.ctaLabel)} ↗</a><ul>${plan.features.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></article>`).join("");
  return `<main class="site site-studio" id="top">${header(config, "creative-studio")}<section class="studio-hero"><div class="studio-kicker"><span>01</span><p>${escapeHtml(config.hero.eyebrow)}</p></div><div class="studio-hero-main"><h1>${escapeHtml(config.hero.headline)}</h1><div class="studio-hero-side"><span aria-hidden="true">✳</span><p>${escapeHtml(config.hero.description)}</p><a class="button button-primary" href="${safeUrl(config.hero.primaryCta.url)}">${escapeHtml(config.hero.primaryCta.label)} <span aria-hidden="true">↗</span></a>${config.hero.secondaryCta ? `<a class="text-link" href="${safeUrl(config.hero.secondaryCta.url)}">${escapeHtml(config.hero.secondaryCta.label)}</a>` : ""}</div></div><div class="studio-hero-bottom"><span>Strategy / Design / Direction</span><span>Made for meaningful work</span><span>Made for what’s next — ${new Date().getFullYear()}</span></div></section>${projectImages(config)}${socialProof(config, true)}<section class="studio-features" id="features"><div class="studio-index">02 <span>What we believe</span></div><div><h2>Good work needs<br><em>good space.</em></h2><div class="studio-feature-list">${studioFeatures}</div></div></section><section class="studio-manifesto"><span>03 / A small reminder</span><p>Less noise.<br><em>More meaning.</em></p><span>Make space for the work only you can do.</span></section><section class="studio-pricing" id="pricing"><div class="studio-index">04 <span>Ways to begin</span></div><div><p class="eyebrow">A good place to start</p><h2>Choose your<br>own pace.</h2><div class="studio-price-list">${studioPlans}</div></div></section><div class="studio-testimonials"><span>05 / In their words</span>${testimonials(config)}</div>${faq(config)}${footer(config)}</main>`;
}

export function renderTemplateBody(config: ProjectConfig): string {
  const renderers: Record<TemplateId, (project: ProjectConfig) => string> = {
    minimalist,
    "modern-saas": modernSaas,
    "creative-studio": creativeStudio,
  };
  return renderers[config.template](config);
}

export function generateHtml(config: ProjectConfig): string {
  const description = config.hero.description.slice(0, 160);
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtml(config.projectName)} | ${escapeHtml(config.brand.name)}</title>\n<meta name="description" content="${escapeHtml(description)}">\n<link rel="stylesheet" href="css/style.css">\n</head>\n<body>\n${renderTemplateBody(config)}\n<script src="js/script.js" defer></script>\n</body>\n</html>\n`;
}
