// Markup ported 1:1 from the original page (tamplo.html, section#tamplo-access). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Access() {
  return (
    <section className="home-section home-contact studio-access surface-white" data-surface-shader="silk" id="tamplo-access">
      <p className="section-label">
        <span>04</span>
        Demo
      </p>
      <h2 className="home-contact__heading" data-reveal="mask">Both products are in beta.</h2>
      <a href="mailto:info@tamplo.io?subject=Tamplo.io%20demo" className="home-contact__email" data-reveal="triangles" data-triangle-button="" data-magnetic="">
        {"Book a "}
        <span className="home-contact__accent">demo</span>
        {" "}
        <svg className="text-link__arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </a>
      <a href="https://tamplo.io" className="text-link" target="_blank" rel="noopener">
        {"Visit Tamplo.io "}
        <svg className="text-link__arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </a>
      <a href="/writerspec" className="studio-next" data-reveal="fade">
        <span className="studio-next__label">Next product</span>
        <span className="studio-next__name" data-reveal="triangles" data-triangle-button="">
          {"WriterSpec "}
          <svg className="text-link__arrow" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </span>
      </a>
    </section>
  );
}
