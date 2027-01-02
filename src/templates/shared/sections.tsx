import type { ProjectConfig } from "@/types/project-config";
import { useEffect, useRef, useState } from "react";
import { getImageAssetBlob } from "@/lib/storage/asset-storage";

export function Brand({ config }: { config: ProjectConfig }) {
  const url = useAssetUrl(config.brand.logoAssetId);
  // eslint-disable-next-line @next/next/no-img-element
  return <a className="template-brand" href="#top" aria-label={`${config.brand.name} home`}>{url ? <img className="template-brand-image" src={url} alt={`${config.brand.name} logo`} /> : config.brand.logoText}</a>;
}

function useAssetUrl(id?: string) {
  const [state, setState] = useState<{ id?: string; url: string }>({ url: "" });
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    if (!id) return;
    void getImageAssetBlob(id).then((blob) => {
      if (!blob) return;
      objectUrl = URL.createObjectURL(blob);
      if (active) setState({ id, url: objectUrl }); else URL.revokeObjectURL(objectUrl);
    }).catch(() => setState({ id, url: "" }));
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id]);
  return state.id === id ? state.url : "";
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
            {feature.imageAssetId && <AssetImage assetId={feature.imageAssetId} alt={feature.title} className="template-feature-image" />}
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AssetImage({ assetId, alt, className }: { assetId: string; alt: string; className: string }) {
  const url = useAssetUrl(assetId);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img className={className} src={url} alt={alt} /> : <span className={`${className} template-image-missing`} role="img" aria-label={`${alt} image unavailable`}>Image unavailable</span>;
}

export function ProjectImages({ config }: { config: ProjectConfig }) {
  return <>
    {config.hero.imageAssetIds.length > 0 && <ImageCarousel assets={config.hero.imageAssetIds.map((id) => ({ id, title: "", caption: "" }))} label="Hero image carousel" />}
    {config.gallery.enabled && config.gallery.items.length > 0 && <ImageCarousel assets={config.gallery.items.map((item) => ({ id: item.assetId, title: item.title ?? "", caption: item.caption ?? "" }))} label="Project gallery" />}
  </>;
}

function ImageCarousel({ assets, label }: { assets: Array<{ id: string; title: string; caption: string }>; label: string }) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | undefined>(undefined);
  const selectedIndex = index % assets.length;
  const item = assets[selectedIndex];
  const url = useAssetUrl(item.id);
  const move = (offset: number) => setIndex((current) => (current + offset + assets.length) % assets.length);
  return <section className="template-carousel" aria-label={label} onKeyDown={(event) => { if (event.key === "ArrowRight") move(1); if (event.key === "ArrowLeft") move(-1); }} tabIndex={0} onTouchStart={(event) => { startX.current = event.touches[0]?.clientX; }} onTouchEnd={(event) => { const end = event.changedTouches[0]?.clientX; if (startX.current !== undefined && end !== undefined && Math.abs(end - startX.current) > 40) move(end < startX.current ? 1 : -1); startX.current = undefined; }}>
    <div className="template-carousel-media">{url ? <AssetPreview alt={item.title || label} src={url} /> : <p role="status">Image unavailable</p>}</div>
    {(item.title || item.caption) && <div className="template-carousel-copy">{item.title && <h3>{item.title}</h3>}{item.caption && <p>{item.caption}</p>}</div>}
    {assets.length > 1 && <div className="template-carousel-controls"><button type="button" aria-label="Previous image" onClick={() => move(-1)}>Previous</button><div aria-label="Choose image" role="group">{assets.map((asset, dot) => <button key={`${asset.id}-${dot}`} type="button" aria-label={`Show image ${dot + 1}`} aria-current={index === dot ? "true" : undefined} onClick={() => setIndex(dot)} />)}</div><button type="button" aria-label="Next image" onClick={() => move(1)}>Next</button></div>}
  </section>;
}

function AssetPreview({ alt, src }: { alt: string; src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} />;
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
