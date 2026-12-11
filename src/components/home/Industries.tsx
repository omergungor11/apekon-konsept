// Markup ported 1:1 from the original page (home.html, section#industries). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function Industries() {
  return (
    <section className="home-section home-industries" data-scroll-buffer="0.7" id="industries" data-insight-name="Experience" data-autoscroll-stop="3.3" data-autoscroll-pace="0.75" aria-labelledby="industries-heading">
      <div className="about-steps">
        <div className="about-steps__pin">
          <p className="section-label">
            <span>04</span>
            Industries
          </p>
          <div className="about-steps__bar">
            <h2 className="home-section__heading about-steps__label" id="industries-heading">Experience across industries</h2>
            <span className="about-steps__rail" data-reveal="fade" aria-hidden="true">
              <span></span>
            </span>
            <div className="about-steps__counter" aria-hidden="true"></div>
          </div>
          <p className="about-steps__note">Selected experience from the founder’s roles and collaborations.</p>
          <ul className="about-steps__track">
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Finance, Insurance & Fintech"}</h3>
                <p className="about-step__clients">
                  <span>Allianz Direct</span>
                  {" "}
                  <span>Generali</span>
                  {" "}
                  <span>Optasia</span>
                  {" "}
                  <span>DigitalRates</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Media, Sports & Broadcasting"}</h3>
                <p className="about-step__clients">
                  <span>Alpha TV</span>
                  {" "}
                  <span>Fortune Greece</span>
                  {" "}
                  <span>SPORT24</span>
                  {" "}
                  <span>News 24/7</span>
                  {" "}
                  <span>Greece-Is</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Research & Emerging Technology"}</h3>
                <p className="about-step__clients">
                  <span>HCILAB, University of Ioannina</span>
                  {" "}
                  <span>Epirus XR Center</span>
                  {" "}
                  <span>{"Q base R&D"}</span>
                  {" "}
                  <span>Neuron Energy Solutions</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Public Sector & Academia"}</h3>
                <p className="about-step__clients">
                  <span>University of Ioannina</span>
                  {" "}
                  <span>Municipality of Ioannina</span>
                  {" "}
                  <span>Regional Union of Municipalities of Ionian Islands</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"E-Commerce & Consumer Brands"}</h3>
                <p className="about-step__clients">
                  <span>{"Husqvarna & Gardena"}</span>
                  {" "}
                  <span>Carpo</span>
                  {" "}
                  <span>Branda</span>
                  {" "}
                  <span>Charma</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Hospitality & Tourism"}</h3>
                <p className="about-step__clients">
                  <span>Palladium Boutique Hotel</span>
                  {" "}
                  <span>Ethereum Mykonos</span>
                  {" "}
                  <span>Amazon Mykonos</span>
                  {" "}
                  <span>Domus Elegance Collection</span>
                  {" "}
                  <span>Villabeat</span>
                  {" "}
                  <span>Galaxy Hotel Iraklio</span>
                  {" "}
                  <span>{"Alkyon Resort Hotel & Spa"}</span>
                </p>
              </div>
            </li>
            <li className="about-step" data-focus-stop="" data-reveal="row" data-insight="" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <div className="about-step__body">
                <h3 className="about-step__title">{"Healthcare & Medical Research"}</h3>
                <p className="about-step__clients">
                  <span>SFEE</span>
                  {" "}
                  <span>Rea Maternity Hospital</span>
                  {" "}
                  <span>HERBAL AID</span>
                </p>
              </div>
            </li>
            <li className="about-step about-step--cta" data-focus-stop="" data-reveal="row" data-autoscroll-stop="1.8" data-autoscroll-hold="0.6">
              <p className="about-step__prompt" data-reveal="row">Don’t see your industry?</p>
              {" "}
              <a href="#footer" className="about-step__cta" data-reveal="triangles" data-triangle-button="" data-magnetic="" data-magnetic-say="Do you feel it?|Do you feel the tension?" data-tooltip-title="Ahh… phew.">
                {"Let’s "}
                <span>talk.</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
