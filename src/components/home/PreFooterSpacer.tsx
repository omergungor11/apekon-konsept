// Markup ported 1:1 from the original page (home.html, section#pre-footer-spacer). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function PreFooterSpacer() {
  return (
    <section className="pre-footer-spacer" id="pre-footer-spacer" data-autoscroll-pace="1.6">
      <div className="pre-footer-spacer__content"></div>
    </section>
  );
}
