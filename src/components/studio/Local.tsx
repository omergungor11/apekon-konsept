// Markup ported 1:1 from the original page (apekon-studio.html, section#studio-local). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Local() {
  return (
    <section className="home-section studio-local" id="studio-local">
      <div className="home-section__split home-section__split--media">
        <figure className="studio-media studio-media--wide">
          <img data-reveal="image" src="/images/studio/interface.webp" alt="The Apekon Studio interface: a chrome Apekon emblem in the viewport, camera views in the Navigator on the left, scene settings in the Inspector on the right, and output settings below" width={2880} height={1440} loading="lazy" />
        </figure>
        <div className="studio-split__copy home-section__copy">
          <p className="section-label">
            <span>03</span>
            Local first
          </p>
          <h2 className="home-section__heading">
            {"Your\u00a0files stay "}
            <span>{"on\u00a0your machine."}</span>
          </h2>
          <p>
            Nothing gets uploaded. Apekon Studio runs on your computer, and each project is a folder you can move anywhere, with its models, materials, renders and exports inside.
          </p>
          <p>Each render goes into a new folder, so you never lose an earlier image.</p>
        </div>
      </div>
    </section>
  );
}
