// Markup ported 1:1 from the original page (home.html, section#studio-description). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function StudioDescription() {
  return (
    <section className="studio-description" id="studio-description" data-autoscroll-stop="3.4" data-autoscroll-hold="1.4" data-scroll-next="" data-scroll-position="middle" data-background-waves="off" data-insight-name="the introduction">
      <div className="studio-description__content">
        <p className="studio-description__text">{" From AI that writes like you to interfaces controlled by your thoughts. "}</p>
      </div>
    </section>
  );
}
