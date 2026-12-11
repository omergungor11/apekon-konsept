// Markup ported 1:1 from the original page (apekon-studio.html, section#studio-overview). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Overview() {
  return (
    <section className="home-section studio-overview surface-white" data-surface-shader="silk" id="studio-overview">
      <figure className="studio-media" data-bend="0.035" aria-hidden="true">
        <canvas className="studio-media__visual" data-visual="head" data-layout="banner" aria-hidden="true"></canvas>
      </figure>
      <div className="home-section__split studio-split">
        <p className="section-label">
          <span>01</span>
          Overview
        </p>
        <div className="studio-split__copy home-section__copy">
          <p>
            Apekon Studio is a desktop app for rendering products. Model prep, materials, lights, cameras and export all happen in one place, so today’s render matches the one from last month.
          </p>
          <p>
            It’s for product designers and the people they work with, who need clean, repeatable views of a physical product and don’t want to run a full 3D pipeline to get them.
          </p>
        </div>
      </div>
    </section>
  );
}
