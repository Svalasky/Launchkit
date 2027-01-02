import type { ProjectConfig } from "@/types/project-config";
import { Brand, Footer, Questions, SocialProof, Testimonial, ProjectImages } from "@/templates/shared/sections";

export function CreativeStudioTemplate({ config }: { config: ProjectConfig }) {
  return (
    <main className="site site-studio" id="top">
      <header className="site-header"><Brand config={config} /><span className="studio-header-note">Independent by nature.<br />Clear by design.</span><nav><a href="#features">Our thinking</a><a href="#pricing">Work with us</a><a href="#faq">Notes</a></nav></header>
      <section className="studio-hero"><div className="studio-kicker"><span>01</span><p>{config.hero.eyebrow}</p></div><div className="studio-hero-main"><h1>{config.hero.headline}</h1><div className="studio-hero-side"><span className="studio-spark" aria-hidden="true">✳</span><p>{config.hero.description}</p><a className="template-cta is-primary" href={config.hero.primaryCta.url}>{config.hero.primaryCta.label}<span aria-hidden="true">↗</span></a></div></div><div className="studio-hero-bottom"><span>Strategy / Design / Direction</span><span>Made for meaningful work</span><span>Est. for what’s next — 2025</span></div></section>
      <ProjectImages config={config} />
      <SocialProof config={config} className="studio-proof" />
      <section className="studio-features" id="features"><div className="studio-section-index">02 <span>What we believe</span></div><div className="studio-feature-content"><h2>Good work needs<br /><em>good space.</em></h2><div className="studio-feature-list">{config.features.map((feature, index) => <article key={feature.id}><span>0{index + 1}</span><div><h3>{feature.title}</h3><p>{feature.description}</p></div><span className="studio-feature-arrow" aria-hidden="true">↗</span></article>)}</div></div></section>
      <section className="studio-manifesto"><span>03 / A small reminder</span><p>Less noise.<br /><em>More meaning.</em></p><span>Make space for the work only you can do.</span></section>
      <section className="studio-pricing" id="pricing"><div className="studio-section-index">04 <span>Ways to begin</span></div><div><p className="template-eyebrow">A good place to start</p><h2>Choose your<br />own pace.</h2><div className="studio-price-list">{config.pricing.map((plan) => <article key={plan.id}><span>{plan.name}</span><div><strong>{plan.price}</strong><small>{plan.period}</small></div><p>{plan.description}</p><a href="#contact" aria-label={`${plan.ctaLabel} for ${plan.name}`}>↗</a></article>)}</div></div></section>
      <div className="studio-testimonial"><span>05 / In their words</span>{config.testimonials.map((quote, index) => <Testimonial config={config} key={quote.id} quoteIndex={index} />)}</div>
      <Questions config={config} />
      <Footer config={config} />
    </main>
  );
}
