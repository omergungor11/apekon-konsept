// Markup ported 1:1 from the original page (tamplo.html, section#tamplo-overview). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Overview() {
  return (
    <section className="home-section studio-overview surface-white" data-surface-shader="silk" id="tamplo-overview">
      <figure className="studio-media" data-bend="0.035" aria-hidden="true">
        <canvas className="studio-media__visual" data-visual="signals" data-layout="banner" aria-hidden="true"></canvas>
      </figure>
      <div className="home-section__split studio-split">
        <p className="section-label">
          <span>01</span>
          Overview
        </p>
        <div className="studio-split__copy home-section__copy">
          <p>
            Tamplo.io is a set of cloud platforms for connected devices and human-computer interaction. Each one handles the data all the way through. It collects it, stores it, shows it live and passes it on.
          </p>
          <p>
            There are two, both in beta. Tamplo.io IoT is for devices and the readings they send, Tamplo.io BCI for signals from brain-computer interfaces.
          </p>
        </div>
      </div>
    </section>
  );
}
