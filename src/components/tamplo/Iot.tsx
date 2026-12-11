// Markup ported 1:1 from the original page (tamplo.html, section#tamplo-iot). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Iot() {
  return (
    <section className="home-section" id="tamplo-iot">
      <p className="section-label">
        <span>02</span>
        Tamplo.io IoT
      </p>
      <h2 className="home-section__heading">
        {"All your devices, "}
        <span>on one screen.</span>
      </h2>
      <div className="home-section__split tamplo-product__intro">
        <div className="home-section__copy">
          <p>
            A cloud dashboard and REST API for IoT devices. Connect them, collect their readings and watch the numbers change as they come in.
          </p>
        </div>
      </div>
      <ol className="feature-list">
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">01</span>
          <h3 className="feature__title">Real-time charts</h3>
          <p className="feature__text">Readings show up in the charts the moment they arrive.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">02</span>
          <h3 className="feature__title">REST API</h3>
          <p className="feature__text">Push data in and pull it back out from your own code.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">03</span>
          <h3 className="feature__title">Device management</h3>
          <p className="feature__text">Add, group and keep an eye on every device from the dashboard.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">04</span>
          <h3 className="feature__title">Alerts</h3>
          <p className="feature__text">Set your own alerts and get notified when a reading needs a look.</p>
        </li>
      </ol>
    </section>
  );
}
