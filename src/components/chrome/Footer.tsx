// Markup ported 1:1 from the original page (every page, footer.footer). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Footer() {
  return (
    <footer className="footer" id="footer" data-autoscroll-stop="3" data-autoscroll-ease="flow" role="contentinfo" data-reveal-line="0.3">
      <div className="footer__content">
        <div className="footer__row">
          <div className="footer__middle">
            <img src="/icons/emblem_white.svg" alt="Apekon emblem" width={789} height={742} />
          </div>
        </div>
        <div className="footer__contact">
          <button type="button" className="footer__email" data-reveal="triangles" data-triangle-button="" data-email="hi@apekon.com" data-tooltip-title="Copy email address" aria-label="Copy email address hi@apekon.com">hi@apekon.com</button>
          <div className="footer__contact-status">
            <span className="footer__copied" aria-live="polite"></span>
          </div>
        </div>
        <div className="footer__meta">
          <ul className="footer__social-links" data-reveal="fade">
            <li>
              <a href="https://www.instagram.com/apekoncom" target="_blank" rel="noopener">Instagram</a>
            </li>
            <li>
              <a href="https://www.linkedin.com/company/apekon/" target="_blank" rel="noopener">LinkedIn</a>
            </li>
            <li>
              <a href="https://www.facebook.com/apekoncom" target="_blank" rel="noopener">Facebook</a>
            </li>
          </ul>
          <ul className="footer__quick-links" data-reveal="fade">
            <li>
              <a href="/terms-of-use" className="footer__link">Terms</a>
            </li>
            <li>
              <a href="/privacy-policy" className="footer__link">Privacy</a>
            </li>
            <li>
              <a href="#" className="footer__link cookie-consent-banner-open" aria-haspopup="dialog">Cookies</a>
            </li>
            <li>
              <span className="footer__link">
                {"© "}
                <span className="footer__year">2026</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
