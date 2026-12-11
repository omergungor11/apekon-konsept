/**
 * core/lib — the three libraries the original bundle inlines, taken from npm instead.
 * Bundle aliases: `je` = gsap, `wt` = ScrollTrigger, `VH` = Lenis. three.js aliases: docs/SPEC.md §5.
 * Client-only (ScrollTrigger touches window when it registers).
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger, Lenis };
