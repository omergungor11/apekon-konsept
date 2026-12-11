// Markup ported 1:1 from the original page (writerspec.html, section#writerspec-hero). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Hero() {
  return (
    <section className="studio-hero hero--statement" id="writerspec-hero" aria-label="WriterSpec introduction" data-section-label="WriterSpec">
      <div className="hero__content">
        <span className="hero__location">In development</span>
        <h1 className="hero__title">WriterSpec studies how someone writes, so a model can write new pieces that sound like them.</h1>
      </div>
    </section>
  );
}
