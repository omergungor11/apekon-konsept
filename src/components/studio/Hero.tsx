// Markup ported 1:1 from the original page (apekon-studio.html, section#studio-hero). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Hero() {
  return (
    <section className="studio-hero hero--statement" id="studio-hero" aria-label="Apekon Studio introduction" data-section-label="Apekon Studio">
      <div className="hero__content">
        <span className="hero__location">In development</span>
        <h1 className="hero__title">Load a CAD or 3D model, pick the finishes, and render the product the same way every time.</h1>
      </div>
    </section>
  );
}
