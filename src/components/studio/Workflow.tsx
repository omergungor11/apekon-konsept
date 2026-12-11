// Markup ported 1:1 from the original page (apekon-studio.html, section#studio-workflow). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Workflow() {
  return (
    <section className="home-section studio-workflow" id="studio-workflow">
      <p className="section-label">
        <span>02</span>
        Workflow
      </p>
      <h2 className="home-section__heading">
        {"Model in, "}
        <span>images out.</span>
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
            <h3 className="service__title">Import</h3>
            <div className="service__body">
              <p className="service__text">Open GLB, glTF, OBJ, STL, PLY or STEP. STEP assemblies are converted locally and keep their parts and colors.</p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">02</span>
            <h3 className="service__title">Materials</h3>
            <div className="service__body">
              <p className="service__text">
                58 built-in materials in eight families, from plastic and paint to metal, glass and powder coat. Assign them part by part.
              </p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">03</span>
            <h3 className="service__title">Light and cameras</h3>
            <div className="service__body">
              <p className="service__text">
                Start from a Studio Preset, or set up the environment, lights, ground shadows, reflections and cameras yourself and save them.
              </p>
            </div>
          </li>
          <li className="service" data-reveal="row">
            <span className="service__num" aria-hidden="true">04</span>
            <h3 className="service__title">Render and export</h3>
            <div className="service__body">
              <p className="service__text">
                Render the current view or every saved camera in one go, photoreal or in technical and illustrated styles. Export the model as GLB.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
