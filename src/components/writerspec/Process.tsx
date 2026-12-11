// Markup ported 1:1 from the original page (writerspec.html, section#writerspec-process). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Process() {
  return (
    <section className="home-section" id="writerspec-process">
      <p className="section-label">
        <span>02</span>
        How it works
      </p>
      <h2 className="home-section__heading">
        {"Reading the\u00a0archive, "}
        <span>{"step\u00a0by\u00a0step."}</span>
      </h2>
      <div className="services">
        <aside className="services__aside" aria-hidden="true">
          <div className="services__counter">
            <span className="services__digits">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span>04</span>
            </span>
            <span className="services__total">/04</span>
          </div>
          <div className="services__ticks">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </aside>
        <ol className="services__list">
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">01</span>
            <h3 className="service__title">Collect</h3>
            <div className="service__body">
              <p className="service__text">
                {"The author's articles are imported and split into a training set and held-out sets, so later tests use writing the system has never seen."}
              </p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">02</span>
            <h3 className="service__title">Analyze and measure</h3>
            <div className="service__body">
              <p className="service__text">
                Each piece is read for the choices the author keeps making, while scripts count sentence length, punctuation and vocabulary precisely.
              </p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">03</span>
            <h3 className="service__title">Build the WriterSpec</h3>
            <div className="service__body">
              <p className="service__text">
                A pattern only becomes a claim if it shows up across several pieces, and every claim links back to the passages behind it.
              </p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">04</span>
            <h3 className="service__title">Compile the skill</h3>
            <div className="service__body">
              <p className="service__text">The claims are turned into concrete writing rules, in one file any capable model can use.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
