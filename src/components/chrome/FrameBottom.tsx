// Markup ported 1:1 from the original page (home.html, .frame__bottom). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function FrameBottom() {
  return (
    <div className="frame__bottom">
      <div className="frame__start">
        <a href="#" className="page-emblem" aria-label="Back to top" data-tooltip-title="Back to top">
          <span className="page-emblem__marks" aria-hidden="true">
            <img className="page-emblem__mark--apekon" src="/icons/emblem_white.svg" alt="" width={32} height={30} />
            {" "}
            <img className="page-emblem__mark--founder" src="/icons/andreas-zorpidis-logo.svg" alt="" width={32} height={24} />
          </span>
        </a>
        <div className="frame__section" aria-hidden="true" hidden>
          <span className="frame__section-number" hidden></span>
          <span className="frame__section-label"></span>
        </div>
      </div>
      <div className="frame__end">
        <div className="frame__player"></div>
        <div className="page-tools"></div>
      </div>
    </div>
  );
}
