import type { ProjectConfig } from "@/types/project-config";
import { Brand, Footer, Features, Questions, SocialProof, Testimonial, ProjectImages } from "@/templates/shared/sections";

export function ModernSaasTemplate({ config }: { config: ProjectConfig }) {
  return (
    <main className="site site-saas" id="top">
      <header className="site-header"><Brand config={config} /><nav><a href="#features">Product</a><a href="#pricing">Pricing</a><a href="#faq">Resources</a></nav><a className="template-cta is-primary header-cta" href={config.hero.primaryCta.url}>Get started <span aria-hidden="true">↗</span></a></header>
      <section className="saas-hero">
        <div className="saas-hero-copy"><p className="template-eyebrow"><span className="saas-live-dot" />{config.hero.eyebrow}</p><h1>{config.hero.headline}</h1><p>{config.hero.description}</p><div className="template-actions"><a className="template-cta is-primary" href={config.hero.primaryCta.url}>{config.hero.primaryCta.label}<span aria-hidden="true">↗</span></a>{config.hero.secondaryCta && <a className="template-text-link" href={config.hero.secondaryCta.url}>{config.hero.secondaryCta.label}</a>}</div><small>No credit card required · Set up in minutes</small></div>
        <div className="saas-product" aria-label="Illustration of a Northstar project dashboard"><div className="saas-product-top"><span>{config.brand.name} / Overview</span><span className="saas-product-avatar">N</span></div><div className="saas-product-body"><div className="saas-product-sidebar"><span /><span /><span /><span /></div><div className="saas-product-content"><div className="saas-product-title">Good morning, team <span>✳</span></div><div className="saas-product-subtitle">Here’s where your focus is today.</div><div className="saas-product-stats"><div><small>Team momentum</small><strong>On track <i>↗ 12%</i></strong></div><div><small>Open priorities</small><strong>08 <i>this week</i></strong></div></div><div className="saas-product-task"><span className="task-check">✓</span><span>Shape the Q3 direction</span><span className="task-date">Today</span></div><div className="saas-product-task"><span className="task-check">✓</span><span>Share customer learnings</span><span className="task-date">Tomorrow</span></div><div className="saas-product-task"><span className="task-open" /><span>Review launch milestones</span><span className="task-date">Friday</span></div></div></div></div>
      </section>
      <ProjectImages config={config} />
      <SocialProof config={config} />
      <Features config={config} />
      <div className="saas-quote-wrap">{config.testimonials.map((quote, index) => <Testimonial config={config} key={quote.id} quoteIndex={index} />)}</div>
      <section className="template-section saas-pricing" id="pricing"><div className="template-section-heading"><p className="template-eyebrow">Clear plans, no surprises</p><h2>Everything your team needs to move.</h2><p>Start with what fits today. Make room for more when you’re ready.</p></div><div className="template-price-grid">{config.pricing.map((plan) => <article className={`template-price ${plan.highlighted ? "is-highlighted" : ""}`} key={plan.id}><p className="template-price-name">{plan.name}{plan.highlighted && <span className="saas-recommended">MOST POPULAR</span>}</p><p className="template-price-amount">{plan.price}<span> / {plan.period}</span></p><p className="template-price-description">{plan.description}</p><a className={`template-cta ${plan.highlighted ? "is-primary" : "is-secondary"}`} href="#contact">{plan.ctaLabel}<span aria-hidden="true">↗</span></a><ul>{plan.features.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div></section>
      <Questions config={config} />
      <Footer config={config} />
    </main>
  );
}
