import type { ProjectConfig } from "@/types/project-config";

export function Brand({ config }: { config: ProjectConfig }) {
  return <a className="template-brand" href="#top" aria-label={`${config.brand.name} home`}>{config.brand.logoText}</a>;
}

export function SocialProof({ config, className = "" }: { config: ProjectConfig; className?: string }) {
  return (
    <section className={`template-proof ${className}`} aria-label="Trusted by">
      <p className="template-proof-title">{config.socialProof.title}</p>
      <div className="template-brand-list">{config.socialProof.brands.map((brand) => <span key={brand}>{brand}</span>)}</div>
    </section>
  );
}

export function Features({ config, numbered = false }: { config: ProjectConfig; numbered?: boolean }) {
  return (
    <section className="template-section" id="features">
      <div className="template-section-heading">
        <p className="template-eyebrow">A more considered way to work</p>
        <h2>Space for what matters.</h2>
      </div>
      <div className={numbered ? "template-feature-list" : "template-feature-grid"}>
        {config.features.map((feature, index) => (
          <article className="template-feature" key={feature.id}>
            <span className="template-feature-index">{numbered ? `0${index + 1}` : feature.icon}</span>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Pricing({ config }: { config: ProjectConfig }) {
  return (
    <section className="template-section template-pricing" id="pricing">
      <div className="template-section-heading">
        <p className="template-eyebrow">Simple by design</p>
        <h2>Choose your kind of momentum.</h2>
      </div>
      <div className="template-price-grid">
        {config.pricing.map((plan) => (
          <article className={`template-price ${plan.highlighted ? "is-highlighted" : ""}`} key={plan.id}>
            <p className="template-price-name">{plan.name}</p>
            <p className="template-price-amount">{plan.price}<span> / {plan.period}</span></p>
            <p className="template-price-description">{plan.description}</p>
            <a className={`template-cta ${plan.highlighted ? "is-primary" : "is-secondary"}`} href="#contact">{plan.ctaLabel}</a>
            <ul>{plan.features.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Testimonial({ config, quoteIndex = 0 }: { config: ProjectConfig; quoteIndex?: number }) {
  const quote = config.testimonials[quoteIndex % config.testimonials.length];
  return (
    <section className="template-quote" aria-label="Customer testimonial">
      <blockquote>“{quote.content}”</blockquote>
      <p><strong>{quote.name}</strong><span>{quote.position}</span></p>
    </section>
  );
}

export function Questions({ config }: { config: ProjectConfig }) {
  return (
    <section className="template-section template-faq" id="faq">
      <div className="template-section-heading"><p className="template-eyebrow">A few details</p><h2>Good to know.</h2></div>
      <div>{config.faqs.map((item) => <details className="template-question" key={item.id}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
    </section>
  );
}

export function Footer({ config }: { config: ProjectConfig }) {
  return <footer className="template-footer" id="contact"><Brand config={config} /><span>{config.brand.copyright}</span></footer>;
}
