/**
 * chrome/backToTop — AwkBackToTop: page emblem
 * Unit: header-frame · Port of reference/assets/script.pretty.js L51250–51371.
 *
 * @fileoverview Back to Top Button Widget
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 */
/* eslint-disable */
// @ts-nocheck
import { cutTo } from "@/runtime/scroll/navigation";

/** bundle `T0` / `Yr` (L51371) */
export class AwkBackToTop {
  static instance: any = null;
  button: any = null;
  isVisible = false;
  scrollThreshold = 300;
  handleScrollEvent: any;
  handleBackToTopClick: any;
  constructor() {
    if (AwkBackToTop.instance) throw new Error("AwkBackToTop is a singleton. Use AwkBackToTop.getInstance() instead.");
    this.handleScrollEvent = this.handleScroll.bind(this);
    this.handleBackToTopClick = this.BackToTop.bind(this);
    AwkBackToTop.instance = this;
  }
  static getInstance(): AwkBackToTop {
    return AwkBackToTop.instance || new AwkBackToTop();
  }
  init() {
    const emblem = document.querySelector(".page-emblem");
    if (emblem) {
      if (this.button === emblem) return this;
      this.button = emblem;
      emblem.addEventListener("click", (event) => {
        event.preventDefault();
        this.BackToTop();
      });
      return this;
    }
    this.createButton();
    this.addEventListeners();
    this.injectStyles();
    return this;
  }
  createButton() {
    const button = document.createElement("button");
    button.id = "backToTopButton";
    button.className = "back-to-top-button";
    button.setAttribute("aria-label", "Back to top");
    button.setAttribute("data-tooltip-title", "Back to top");
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-up" viewBox="0 0 16 16">
        <path fill-rule="evenodd" d="M8 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L7.5 2.707V14.5a.5.5 0 0 0 .5.5"></path>
      </svg>
    `;
    document.body.appendChild(button);
    this.button = button;
  }
  injectStyles() {
    const css = `
 
        /* Back to Top Button */
        .back-to-top-button {
            position: fixed;
            bottom: 60px;  /* initial (pre-scroll) value — JS animates this */
            right: 64px;   /* starts at same position as volume button — slides left when volume appears */
            padding: 10px 13px; /* 0.625rem 0.9375rem */
            color: var(--white);
            border-radius: 50%;
            cursor: pointer;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s ease, visibility 0.3s ease, bottom 0.3s ease, right 0.4s ease;
            background: rgb(0 0 0 / 10%);
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
            backdrop-filter: blur(4.8px);
            -webkit-backdrop-filter: blur(4.8px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            aspect-ratio: 1/1;
            z-index: 998;
        }

        .back-to-top-button.visible {
            opacity: 1;
            visibility: visible;
        }

        .back-to-top-button.near-footer {
            bottom: 96px !important; /* lift both buttons when near footer */
        }


    `;
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
  }
  addEventListeners() {
    if (this.button) {
      this.button.addEventListener("click", this.handleBackToTopClick);
      window.addEventListener("scroll", this.handleScrollEvent);
    }
  }
  removeEventListeners() {
    if (this.button) {
      this.button.removeEventListener("click", this.handleBackToTopClick);
      window.removeEventListener("scroll", this.handleScrollEvent);
    }
  }
  handleScroll() {
    const y = window.scrollY;
    if (y > this.scrollThreshold && !this.isVisible) this.showButton();
    else if (y <= this.scrollThreshold && this.isVisible) this.hideButton();
    const footerBottom = document.querySelector(".footer__bottom");
    if (footerBottom) {
      if (footerBottom.getBoundingClientRect().top - window.innerHeight < 100) this.button.classList.add("near-footer");
      else this.button.classList.remove("near-footer");
    }
  }
  showButton() {
    this.button.classList.add("visible");
    this.isVisible = true;
  }
  hideButton() {
    this.button.classList.remove("visible");
    this.isVisible = false;
  }
  BackToTop() {
    if (cutTo(0)) return;
    if ((window as any).lenis) (window as any).lenis.scrollTo(0, { duration: 2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
  destroy() {
    this.removeEventListeners();
    if (this.button) {
      this.button.remove();
      this.button = null;
    }
    AwkBackToTop.instance = null;
  }
}
