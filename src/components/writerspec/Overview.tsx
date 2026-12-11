// Markup ported 1:1 from the original page (writerspec.html, section#writerspec-overview). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Overview() {
  return (
    <section className="home-section studio-overview surface-white" data-surface-shader="silk" id="writerspec-overview">
      <figure className="studio-media" data-bend="0.035" aria-hidden="true">
        <canvas className="studio-media__visual" data-visual="manuscript" data-layout="banner" aria-hidden="true"></canvas>
      </figure>
      <div className="home-section__split studio-split">
        <p className="section-label">
          <span>01</span>
          Overview
        </p>
        <div className="studio-split__copy home-section__copy">
          <p>
            {"WriterSpec is Apekon's research into writing style. It reads an author's past work and writes up how they write, from word choice and sentence rhythm to the way they open and build a piece, with evidence for every point."}
          </p>
          <p>
            That write-up is then compiled into an author skill. It’s a single file of rules a capable model can follow to write something new, on a new subject, in the same voice.
          </p>
        </div>
      </div>
    </section>
  );
}
