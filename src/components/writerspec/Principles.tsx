// Markup ported 1:1 from the original page (writerspec.html, section#writerspec-principles). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Principles() {
  return (
    <section className="home-section" id="writerspec-principles">
      <p className="section-label">
        <span>03</span>
        Principles
      </p>
      <h2 className="home-section__heading">
        {"Nothing\u00a0taken "}
        <span>{"on\u00a0faith."}</span>
      </h2>
      <ol className="feature-list">
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">01</span>
          <h3 className="feature__title">Traceable</h3>
          <p className="feature__text">Each rule links to a claim, each claim to its patterns, and each pattern to the original passages.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">02</span>
          <h3 className="feature__title">Style, not facts</h3>
          <p className="feature__text">Old articles teach the voice, not the facts. What’s true today comes from the brief.</p>
        </li>
        <li className="feature" data-reveal="row">
          <span className="feature__num" aria-hidden="true">03</span>
          <h3 className="feature__title">Blind-tested</h3>
          <p className="feature__text">New writing is scored against the held-out passages by an evaluator that doesn’t know which method wrote it.</p>
        </li>
      </ol>
      <p className="tamplo-stack" data-reveal="fade">
        <span>Languages</span>
        {" English · Greek"}
      </p>
    </section>
  );
}
