// Markup ported 1:1 from the original page (tamplo.html, section#tamplo-hero). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Hero() {
  return (
    <section className="studio-hero hero--statement" id="tamplo-hero" aria-label="Tamplo.io introduction" data-section-label="Tamplo.io">
      <div className="hero__content">
        <span className="hero__location">Beta</span>
        <h1 className="hero__title">Cloud software for live data from connected devices and brain-computer interfaces.</h1>
      </div>
    </section>
  );
}
