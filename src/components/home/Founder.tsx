// Markup ported 1:1 from the original page (home.html, section#about-content). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Founder() {
  return (
    <section className="home-section founder" id="about-content" data-insight-name="Founder" data-autoscroll-pace="0.8" data-emblem="founder">
      <p className="section-label">
        <span>05</span>
        The founder
      </p>
      <div className="founder__stage" data-scroll-buffer="0.7" data-land="0.75" data-autoscroll-stop="6" data-autoscroll-ease="linear" data-autoscroll-exit="match">
        <div className="founder__pin">
          <figure className="founder__portrait" data-tickle-say="That tickles.">
            <img src="/images/andreas_full.webp" data-clay="/images/andreas_chrome.webp" alt="Andreas Zorpidis, founder of Apekon" width={1200} height={1680} loading="lazy" />
          </figure>
          <h2 className="home-section__heading founder__name" data-reveal="none">
            <span className="founder__first">Andreas</span>
            {" "}
            <span className="founder__last">Zorpidis</span>
          </h2>
        </div>
      </div>
      <div className="founder__story">
        <div className="founder__story-pin" data-autoscroll-stop="2.4" data-autoscroll-exit="match">
          <span className="founder__aside" data-reveal="fade">(Behind Apekon)</span>
          <p className="founder__statement" data-autoscroll-stop="10" data-autoscroll-ease="linear" data-autoscroll-hold="0">
            Apekon is led by Andreas Zorpidis, a technology leader and engineer with over a decade of experience delivering digital products and driving digital transformation. His work spans technology strategy, solutions architecture and team leadership, connecting business goals with the systems and people that bring them to life.
          </p>
        </div>
      </div>
    </section>
  );
}
