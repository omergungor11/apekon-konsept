// Markup ported 1:1 from the original page (tamplo.html, section#tamplo-bci). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Bci() {
  return (
    <section className="home-section" id="tamplo-bci">
      <p className="section-label">
        <span>03</span>
        Tamplo.io BCI
      </p>
      <h2 className="home-section__heading">
        {"Brain signals, "}
        <span>both ways.</span>
      </h2>
      <div className="home-section__split tamplo-product__intro">
        <div className="home-section__copy">
          <p>
            A full setup for brain-computer interface signals. A cloud dashboard and a desktop client talk to each other in real time.
          </p>
        </div>
      </div>
      <ol className="feature-list">
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">01</span>
          <h3 className="feature__title">Two-way, in real time</h3>
          <p className="feature__text">Signals stream in from the headset while commands go back out, live.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">02</span>
          <h3 className="feature__title">UDP, OSC and WebSockets</h3>
          <p className="feature__text">Hook it up to the tools you already use, from creative software to the browser.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">03</span>
          <h3 className="feature__title">Desktop client</h3>
          <p className="feature__text">An Electron app that sits between the headset and the cloud.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">04</span>
          <h3 className="feature__title">Signal processing</h3>
          <p className="feature__text">Clean and filter the signals before they reach your app.</p>
        </li>
      </ol>
      <p className="tamplo-stack" data-reveal="fade">
        <span>Built with</span>
        {" JavaScript · Node.js · Express.js · Electron.js · REST API · UDP · OSC · WebSockets"}
      </p>
    </section>
  );
}
