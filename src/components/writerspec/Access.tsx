// Markup ported 1:1 from the original page (writerspec.html, section#writerspec-access). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Access() {
  return (
    <section className="home-section home-contact studio-access surface-white" data-surface-shader="silk" id="writerspec-access">
      <p className="section-label">
        <span>04</span>
        Status
      </p>
      <h2 className="home-contact__heading" data-reveal="mask">{"WriterSpec is still a\u00a0research project."}</h2>
      <a href="mailto:hi@apekon.com?subject=WriterSpec" className="home-contact__email" data-reveal="triangles" data-triangle-button="" data-magnetic="">
        {"Get in "}
        <span className="home-contact__accent">touch</span>
        {" "}
        <svg className="text-link__arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </a>
      <p className="studio-access__note" data-reveal="fade">Email hi@apekon.com about the research, or if you’d like to work on it together.</p>
      <a href="/apekon-studio" className="studio-next" data-reveal="fade">
        <span className="studio-next__label">Next product</span>
        <span className="studio-next__name" data-reveal="triangles" data-triangle-button="">
          {"Apekon Studio "}
          <svg className="text-link__arrow" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </span>
      </a>
    </section>
  );
}
