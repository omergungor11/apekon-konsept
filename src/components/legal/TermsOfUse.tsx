// Markup ported 1:1 from the original page (terms-of-use.html, div.privacy-policy). Keep class names, attributes and order:
// the runtime (src/runtime) finds everything by selector. Behaviour lives in src/runtime, not here.
export default function TermsOfUse() {
  return (
    <div className="privacy-policy">
      <div className="privacy-policy__head" data-reveal="text">
        <h1>Terms of use</h1>
        <p>Last updated: October 13, 2026</p>
      </div>
      <section className="privacy-policy__body surface-white" data-surface-shader="silk" data-reveal="text">
        <h2>
          <span className="privacy-policy__num">01</span>
          About this website
        </h2>
        <p>
          {"apekon.com is the personal website and portfolio of Andreas Zorpidis, based in Athens, Greece. Apekon is his personal brand, not a company, and in these terms “Apekon” refers to Andreas Zorpidis. Apekon can be reached at "}
          <a href="mailto:hi@apekon.com">hi@apekon.com</a>
          . By using this website you accept these terms. If you do not accept them, please do not use it.
        </p>
        <h2>
          <span className="privacy-policy__num">02</span>
          What the website is for
        </h2>
        <p>
          The website presents Apekon’s work, experience, products and research. Nothing on it is an offer to sell a product or service, and nothing can be bought through it. Any work agreed with Apekon would be covered by a separate written agreement.
        </p>
        <h2>
          <span className="privacy-policy__num">03</span>
          Experience and organizations mentioned
        </h2>
        <p>
          The organizations named on this website are mentioned only to describe experience Andreas Zorpidis gained through his employment, freelance, research and academic roles, including work carried out as an employee of other companies. Their mention does not mean that they are clients of Apekon or that they endorse Andreas Zorpidis, Apekon or its products. All names and trademarks belong to their respective owners.
        </p>
        <h2>
          <span className="privacy-policy__num">04</span>
          Products and research
        </h2>
        <p>
          Apekon Studio, Tamplo.io and WriterSpec are presented as in development, in beta or as research. Their descriptions are for information only: features, availability and status may change, and nothing on this website is a promise that a product will be released or will work in a particular way. Tamplo.io has its own website and terms.
        </p>
        <h2>
          <span className="privacy-policy__num">05</span>
          Content and intellectual property
        </h2>
        <p>
          Unless stated otherwise, the content of this website, including its text, design, images, code, the Apekon name and the Apekon emblem, belongs to Andreas Zorpidis. You may view and share links to it, but you may not copy, modify or reuse it for commercial purposes without written permission from Andreas Zorpidis. Third-party fonts, music and software used on the website remain the property of their owners and are used under their licenses.
        </p>
        <h2>
          <span className="privacy-policy__num">06</span>
          Using the website
        </h2>
        <p>
          Please do not misuse the website, for example by trying to gain unauthorized access to it, interfering with how it works, or using it to break any law.
        </p>
        <p>
          {"The music player’s optional microphone and “play your own song” features are for your own enjoyment of the website’s visuals. They run only in your browser, and nothing is recorded, uploaded or shared (see the "}
          <a href="/privacy-policy">Privacy Policy</a>
          ). Only play songs you have the right to listen to.
        </p>
        <h2>
          <span className="privacy-policy__num">07</span>
          Links to other websites
        </h2>
        <p>
          The website links to other websites, such as Tamplo.io and social networks. Apekon does not control them and is not responsible for their content or their privacy practices.
        </p>
        <h2>
          <span className="privacy-policy__num">08</span>
          Liability
        </h2>
        <p>
          Apekon takes care to keep the website accurate and available, but it is provided as it is, and Apekon cannot guarantee that it will always be complete, up to date or free of errors. To the extent permitted by law, Apekon is not liable for any loss arising from your use of the website. Nothing in these terms limits liability for intent or gross negligence, or any right you have under mandatory consumer protection law.
        </p>
        <h2>
          <span className="privacy-policy__num">09</span>
          Governing law
        </h2>
        <p>
          These terms are governed by Greek law. Disputes are subject to the courts of Athens, Greece, without prejudice to any mandatory right you have to bring a claim in the courts of the country where you live.
        </p>
        <h2>
          <span className="privacy-policy__num">10</span>
          Changes to these terms
        </h2>
        <p>
          Apekon may update these terms when the website changes. The date at the top shows when they were last updated.
        </p>
        <h2>
          <span className="privacy-policy__num">11</span>
          Contact
        </h2>
        <p>
          {"For any question about these terms, email "}
          <a href="mailto:hi@apekon.com">hi@apekon.com</a>
          .
        </p>
      </section>
    </div>
  );
}
