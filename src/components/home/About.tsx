// Markup ported 1:1 from the original page (home.html, section#about). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function About() {
  return (
    <section className="home-section home-about surface-white" data-surface-layer="silk" data-scroll-buffer="0.7" data-orb-reveal="" data-bend="0" id="about" data-insight-name="About" data-autoscroll-stop="2.8" data-autoscroll-ease="steady" data-autoscroll-pace="0.8" data-scroll-next="">
      <div className="about__pin" data-bend-copy="" data-scroll-tail="0.6">
        <p className="section-label">
          <span>01</span>
          Point of view
        </p>
        <h2 className="home-section__heading about__heading">
          <span className="about__line">{"We see the\u00a0business"}</span>
          {" "}
          <span className="about__line about__line--end">behind the technology.</span>
        </h2>
        <div className="about__intro">
          <div className="home-section__copy about__copy" data-reveal="none">
            <p data-autoscroll-stop="4" data-autoscroll-ease="linear">
              Apekon is an independent technology partner for product teams, business leaders and agencies. We work as an extension of your team, with a direct, collaborative approach from the first conversation to delivery.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
