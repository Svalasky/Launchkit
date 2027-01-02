import type { ProjectConfig } from "@/types/project-config";
import { Brand, Footer, Features, Questions, SocialProof, Testimonial, ProjectImages } from "@/templates/shared/sections";

export function MinimalistTemplate({ config }: { config: ProjectConfig }) {
  return (
    <main className="site site-minimal" id="top">
      <header className="site-header"><Brand config={config} /><nav><a href="#features">Approach</a><a href="#pricing">Plans</a><a href="#faq">FAQ</a></nav></header>
      <section className="minimal-hero">
        <p className="template-eyebrow">{config.hero.eyebrow}</p>
        <h1>{config.hero.headline}</h1>
        <p className="minimal-description">{config.hero.description}</p>
        <div className="template-actions"><a className="template-cta is-primary" href={config.hero.primaryCta.url}>{config.hero.primaryCta.label}<span aria-hidden="true">↗</span></a>{config.hero.secondaryCta && <a className="template-text-link" href={config.hero.secondaryCta.url}>{config.hero.secondaryCta.label}</a>}</div>
        <div className="minimal-ornament" aria-hidden="true"><span /><span /><span /></div>
        <ProjectImages config={config} />
      </section>
      <SocialProof config={config} />
      <Features config={config} numbered />
      {config.testimonials.map((quote, index) => <Testimonial config={config} key={quote.id} quoteIndex={index} />)}
      <section className="minimal-pricing-intro" id="pricing"><p className="template-eyebrow">Room to grow</p><h2>Simple plans.<br />Thoughtful progress.</h2><a className="template-text-link" href="#faq">See what fits your work <span aria-hidden="true">↗</span></a></section>
      <section className="minimal-price-lines">{config.pricing.map((plan) => <article key={plan.id}><div><h3>{plan.name}</h3><p>{plan.description}</p></div><strong>{plan.price}<span> / {plan.period}</span></strong></article>)}</section>
      <Questions config={config} />
      <Footer config={config} />
    </main>
  );
}
