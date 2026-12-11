// Markup ported 1:1 from the original page (home.html, section#hero). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Hero() {
  return (
    <section className="hero hero--statement" id="hero" data-autoscroll-wait="" data-autoscroll-invite="" data-orb="" data-orb-range="4.3" data-autoscroll-exit="match" data-insight-name="the opening">
      <h1 className="visually-hidden">{"Apekon: Digital Product Strategy & Engineering"}</h1>
      <div className="hero__content">
        <span className="hero__location">Athens, GR · Worldwide</span>
        <p className="hero__title">We turn ambitious ideas into scalable digital products through strategy, engineering and research.</p>
      </div>
    </section>
  );
}
