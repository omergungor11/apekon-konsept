// Markup ported 1:1 from the original page (home.html, section#products). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Products() {
  return (
    <section className="home-section home-products" data-scroll-buffer="0.7" id="products" data-insight-name="Products" data-autoscroll-stop="1.3" data-autoscroll-hold="0" data-autoscroll-exit="match" data-autoscroll-pace="0.7" data-speed-say="Slow down, there’s a lot here.">
      <div className="products__intro">
        <p className="section-label">
          <span>03</span>
          {"Products & research"}
        </p>
        <h2 className="home-section__heading">
          {"Ideas, "}
          <span>put to work.</span>
        </h2>
      </div>
      <div className="product-stack">
        <div className="product-stage" data-nav-compact="">
          <article aria-labelledby="product-apekon-studio-name" className="product-panel surface-white" data-surface-layer="silk" data-bend="0.035" data-focus-stop="" data-insight="" data-autoscroll-stop="0.8" data-autoscroll-hold="1" data-autoscroll-exit="match">
            <div className="product-panel__head" data-bend-copy="">
              <h3 className="product-panel__name" id="product-apekon-studio-name">Apekon Studio</h3>
              <span className="product-panel__status">In development</span>
              <span className="product-panel__rule" aria-hidden="true"></span>
            </div>
            <div className="product-panel__body">
              <div className="product-panel__info" data-bend-copy="">
                <p id="product-apekon-studio-text" className="product-panel__text">
                  Load a model, choose the finishes and render it the same way every time, one view or a whole batch, starting from studio presets.
                </p>
                <a href="/apekon-studio" id="product-apekon-studio-link" className="text-link" data-reveal="triangles" data-triangle-button="" aria-describedby="product-apekon-studio-text">
                  {"Explore Apekon Studio "}
                  <svg className="text-link__arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              </div>
              <canvas className="product-panel__media" data-follows-link="product-apekon-studio-link" data-tooltip-title="Explore Apekon Studio" data-surface-dark="" data-visual="head" data-layout="banner" aria-hidden="true"></canvas>
            </div>
          </article>
          <article aria-labelledby="product-tamplo-name" className="product-panel surface-white" data-surface-layer="silk" data-bend="0.035" data-focus-stop="" data-insight="" data-autoscroll-stop="3" data-autoscroll-hold="1" data-autoscroll-exit="match">
            <div className="product-panel__head" data-bend-copy="">
              <h3 className="product-panel__name" id="product-tamplo-name">Tamplo.io</h3>
              <span className="product-panel__status">Beta</span>
              <span className="product-panel__rule" aria-hidden="true"></span>
            </div>
            <div className="product-panel__body">
              <div className="product-panel__info" data-bend-copy="">
                <p id="product-tamplo-text" className="product-panel__text">
                  Cloud platforms for IoT devices and brain-computer interfaces. Collect device readings and brain signals, manage them, and watch them live.
                </p>
                <a href="/tamplo" id="product-tamplo-link" className="text-link" data-reveal="triangles" data-triangle-button="" aria-describedby="product-tamplo-text">
                  {"Explore Tamplo.io "}
                  <svg className="text-link__arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              </div>
              <canvas className="product-panel__media" data-follows-link="product-tamplo-link" data-tooltip-title="Explore Tamplo.io" data-visual="signals" data-layout="banner" aria-hidden="true"></canvas>
            </div>
          </article>
          <article aria-labelledby="product-writerspec-name" className="product-panel surface-white" data-surface-layer="silk" data-bend="0.035" data-focus-stop="" data-insight="" data-autoscroll-stop="3" data-autoscroll-hold="1" data-autoscroll-exit="match">
            <div className="product-panel__head" data-bend-copy="">
              <h3 className="product-panel__name" id="product-writerspec-name">WriterSpec</h3>
              <span className="product-panel__status">In development</span>
              <span className="product-panel__rule" aria-hidden="true"></span>
            </div>
            <div className="product-panel__body">
              <div className="product-panel__info" data-bend-copy="">
                <p id="product-writerspec-text" className="product-panel__text">
                  Research into writing style. It learns how you write from your past work and turns that into rules a model can follow in your voice.
                </p>
                <a href="/writerspec" id="product-writerspec-link" className="text-link" data-reveal="triangles" data-triangle-button="" aria-describedby="product-writerspec-text">
                  {"Explore WriterSpec "}
                  <svg className="text-link__arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              </div>
              <canvas className="product-panel__media" data-follows-link="product-writerspec-link" data-tooltip-title="Explore WriterSpec" data-visual="manuscript" data-layout="banner" aria-hidden="true"></canvas>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
