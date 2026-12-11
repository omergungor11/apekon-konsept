// @ts-nocheck
/**
 * chrome/cookieConsent — the cookie banner (an .awk-sheet), Google consent mode v2 bookkeeping.
 * Unit: player-tools · Port of reference/cookie/cookieconsent.js (a separate 9.9 KB script on the original,
 * not part of the bundle). Google Tag Manager itself is NOT loaded in the concept; keep the dataLayer/gtag
 * calls so the logic is intact, they just go nowhere.
 *
 * The original is deferred and sets `window.onload`; boot calls `initCookieConsent()` on window load instead.
 */
/* eslint-disable */

/*
    Overview: Consent mode parameters

    Setting Name            Used by Google    Description
    ad_storage              Yes               Enables storage (such as cookies) related to advertising
    analytics_storage       Yes               Enables storage (such as cookies) related to analytics e.g. visit duration
    ad_user_data            Yes               Whether Google’s services can use user data for building advertising audiences
    ad_personalization      Yes               Whether Google’s services can use the data for remarketing
    functionality_storage   No                Enables storage that supports the functionality of the website or app e.g. language settings
    personalization_storage No                Enables storage related to personalization e.g. video recommendations
    security_storage        No                Enables storage related to security such as authentication functionality, fraud prevention, and other user protection
*/

// Bump the version to ask every visitor again (choices stored under an older key are ignored).
const CONSENT_KEY = "consentMode.v2";

let started = false;

export function initCookieConsent() {
  if (started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };
  const gtag = window.gtag;

  // A sheet (see "Sheets" in style.css), like the accessibility panel. Reject all and Accept all carry equal weight
  // (two halves of one row); Customize shows the categories as rows with their Off/On state. The categories are the
  // privacy policy's: Necessary, Analytics and Marketing (remarketing and personalization storage stay denied).
  const cookie_consent_banner_dom = `
    <section id="cookie-consent-banner" class="cookie-consent-banner awk-sheet" role="dialog" aria-labelledby="cookie-consent-title">
        <div class="cookie-consent-head">
          <p class="awk-sheet__label" id="cookie-consent-title">Cookies</p>
          <button type="button" class="awk-sheet__link" data-cookie-collapse>Hide options</button>
        </div>
        <p class="awk-sheet__text">Analytics and marketing cookies stay off unless you allow them. <a href="/privacy-policy">Privacy policy</a></p>
        <div class="cookie-consent-options" role="group" aria-label="Cookie categories">
          <label class="awk-sheet__row"><span>Necessary</span><input id="consent-necessary" type="checkbox" value="Necessary" checked disabled><span class="awk-sheet__state" aria-hidden="true"></span></label>
          <label class="awk-sheet__row"><span>Analytics</span><input id="consent-analytics" type="checkbox" value="Analytics"><span class="awk-sheet__state" aria-hidden="true"></span></label>
          <label class="awk-sheet__row"><span>Marketing</span><input id="consent-marketing" type="checkbox" value="Marketing"><span class="awk-sheet__state" aria-hidden="true"></span></label>
        </div>
        <div class="cookie-consent-choices">
          <button type="button" id="cookie-consent-btn-reject-all" class="cookie-consent-choice">Reject all</button>
          <button type="button" id="cookie-consent-btn-accept-all" class="cookie-consent-choice">Accept all</button>
          <button type="button" class="awk-sheet__link" data-cookie-customize>Customize</button>
          <button type="button" id="cookie-consent-btn-accept-some" class="awk-sheet__link" data-cookie-save>Save selection</button>
        </div>
    </section>
  `;

  // First in the Tab order after the skip link (fixed, it is shown where it is either way): a keyboard user meets it
  // before the page, not after the footer it covers.
  const skip_link = document.querySelector(".skip-link");
  if (skip_link) skip_link.insertAdjacentHTML("afterend", cookie_consent_banner_dom);
  else document.body.insertAdjacentHTML("beforeend", cookie_consent_banner_dom);
  const cookie_consent_banner = document.getElementById("cookie-consent-banner");
  // A keyboard focus it would cover (the footer's links, at the bottom right): it moves to the top while that has the
  // focus (style.css, is-aside), so the focus is never under it.
  document.addEventListener("focusin", (event) => {
    const target = event.target;
    let covered = false;
    if (cookie_consent_banner.classList.contains("is-shown") && !cookie_consent_banner.contains(target) && target.matches?.(":focus-visible")) {
      // Measured where it sits at the bottom (moved aside, it covers nothing there and would come straight back).
      cookie_consent_banner.classList.remove("is-aside");
      const a = target.getBoundingClientRect();
      const b = cookie_consent_banner.getBoundingClientRect();
      covered = a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
    }
    if (covered || !cookie_consent_banner.contains(target)) cookie_consent_banner.classList.toggle("is-aside", covered);
  });
  let hideTimer = 0;

  function dnt() {
    return navigator.doNotTrack == "1" || window.doNotTrack == "1";
  }

  function gpc() {
    return navigator.globalPrivacyControl || window.globalPrivacyControl;
  }

  // customize: open with the categories showing (from "Cookie settings").
  function showBanner(customize = false) {
    const cm = JSON.parse(window.localStorage.getItem(CONSENT_KEY));
    if (cm && cm.functionality_storage) {
      if (cm.functionality_storage == "granted") {
        document.querySelector("#consent-necessary").checked = true;
        document.querySelector("#consent-necessary").disabled = true;
      } else {
        document.querySelector("#consent-necessary").checked = false;
        document.querySelector("#consent-necessary").disabled = false;
      }
      document.querySelector("#consent-analytics").checked = cm.analytics_storage == "granted" ? true : false;
      document.querySelector("#consent-marketing").checked = cm.ad_storage == "granted" ? true : false;
    }
    clearTimeout(hideTimer);
    cookie_consent_banner.classList.toggle("is-customizing", customize);
    cookie_consent_banner.classList.add("is-shown");
    requestAnimationFrame(() => requestAnimationFrame(() => cookie_consent_banner.classList.add("is-open")));
  }

  function hideBanner() {
    cookie_consent_banner.classList.remove("is-open");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => cookie_consent_banner.classList.remove("is-shown"), 250);
  }

  window.cookieconsent = {
    show: showBanner,
    hide: hideBanner,
  };

  function setConsent(consent) {
    const consentMode = {
      ad_storage: consent.marketing && !dnt() ? "granted" : "denied",
      analytics_storage: consent.analytics && !dnt() ? "granted" : "denied",
      ad_user_data: consent.marketing && !dnt() ? "granted" : "denied",
      ad_personalization: consent.partners && !gpc() ? "granted" : "denied",
      functionality_storage: consent.necessary ? "granted" : "denied",
      personalization_storage: consent.preferences ? "granted" : "denied",
      security_storage: consent.necessary ? "granted" : "denied",
    };
    window.cookieconsent.consentMode = consentMode;
    gtag("consent", "update", consentMode);
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consentMode));
  }

  if (cookie_consent_banner) {
    // Any link that opens the banner (the footer's Cookies), on this page or one that arrives later with a page change
    // (the footer comes with each page): one listener on the document, not one bound to the links there at first.
    document.addEventListener("click", (event) => {
      const opener = event.target.closest?.(".cookie-consent-banner-open");
      if (!opener) return;
      event.preventDefault();
      showBanner(true);
    });

    if (window.localStorage.getItem(CONSENT_KEY)) {
      hideBanner();
    } else {
      // A first visit: the banner waits until the loading screen and the intro have gone, so the site is what the
      // visitor sees first. Nothing optional runs meanwhile (consent stays denied until a choice is made).
      const waitForIntro = () => {
        if (document.getElementById("loading-screen")) setTimeout(waitForIntro, 200);
        else
          setTimeout(() => {
            if (!window.localStorage.getItem(CONSENT_KEY)) showBanner();
          }, 900);
      };
      waitForIntro();
    }

    cookie_consent_banner.querySelector("[data-cookie-customize]").addEventListener("click", () => {
      cookie_consent_banner.classList.add("is-customizing");
      cookie_consent_banner.querySelector("#consent-analytics").focus();
    });
    cookie_consent_banner.querySelector("[data-cookie-collapse]").addEventListener("click", () => {
      cookie_consent_banner.classList.remove("is-customizing");
      cookie_consent_banner.querySelector("[data-cookie-customize]").focus();
    });
    cookie_consent_banner.querySelector("#cookie-consent-btn-accept-all").addEventListener("click", () => {
      setConsent({
        necessary: true,
        analytics: true,
        marketing: true,
      });
      hideBanner();
    });
    cookie_consent_banner.querySelector("#cookie-consent-btn-accept-some").addEventListener("click", () => {
      setConsent({
        necessary: true,
        analytics: document.querySelector("#consent-analytics").checked,
        marketing: document.querySelector("#consent-marketing").checked,
      });
      hideBanner();
    });
    cookie_consent_banner.querySelector("#cookie-consent-btn-reject-all").addEventListener("click", () => {
      setConsent({
        necessary: true,
        analytics: false,
        marketing: false,
      });
      hideBanner();
    });
  }
}
