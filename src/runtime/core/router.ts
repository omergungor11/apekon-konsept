/**
 * core/router — stands in for @barba/core (bundle `Di`, L48568–50182, NOT ported) on top of the Next App Router.
 *
 * The original swaps `[data-barba="container"]` elements with Barba and hangs everything off its hooks. Here
 * Next renders the pages (each page's <main> is still `data-barba="container"` with `data-barba-namespace`), and
 * this object exposes the part of Barba's API the site uses, with the same hook order and payloads:
 *
 *   before → beforeLeave → transition.leave → afterLeave → [Next navigation] → beforeEnter → transition.enter
 *   → afterEnter → after
 *
 * The React side is src/components/RuntimeProvider.tsx: it puts `window.__awkNext = { push, prefetch }` in place
 * and fires `awk:route` on `document` after every committed pathname change.
 *
 * Differences from Barba that callers should know:
 *  - `next.html` is always "" (Next updates <head> itself; `fW` in scroll/navigation becomes a no-op).
 *  - `next.container` is set from `beforeEnter` on; the old container is removed from the document by React at
 *    the navigation (the original hides it with display:none in `leave` first, which still happens).
 *  - Back/forward: Next has already swapped the page when we hear about it, so `leave` runs against the detached
 *    old container (no visible leave), then the enter half runs with trigger "popstate".
 *  - A navigation first hides the incoming container (`html.awk-routing`) so it never shows un-faded between React's
 *    commit and `beforeEnter`; the hide is lifted once `beforeEnter` has set the inline opacity.
 *  - Rapid clicks are queued by `initNavigation` (scroll/navigation), `go` itself ignores calls while a transition runs
 *    and a navigation to the page you are already on is a no-op.
 *  - Known gap on back/forward: Next has already swapped the page when `awk:route` fires, so the visible "leave"
 *    (page fades up) cannot be reproduced; the incoming page is held at opacity 0 while the chrome leaves and the
 *    orb shrinks against the detached old container, then the normal enter runs. `scrollY` has usually been reset
 *    by then, so the per-path scroll memory (`beforeLeave`) can read 0.
 *  - Needs `cacheComponents` OFF in next.config.ts: with it Next keeps previous routes alive as hidden <Activity>
 *    trees, so stale `[data-barba="container"]` nodes pile up in the document.
 * Owned by the scroll-nav unit after the foundation.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Url = { href: string; path: string; hash: string; query: Record<string, string>; port: string | null };
export type PageData = { container: HTMLElement | null; namespace: string; url: Url; html: string };
export type HookData = { current: PageData; next: PageData; trigger: any; event?: Event };
type Hook = (data: HookData) => unknown;
type Transition = { name?: string; leave?: Hook; enter?: Hook };
type HookName = "before" | "beforeLeave" | "afterLeave" | "beforeEnter" | "afterEnter" | "after";

const HOOKS: HookName[] = ["before", "beforeLeave", "afterLeave", "beforeEnter", "afterEnter", "after"];
const registered = Object.fromEntries(HOOKS.map((name) => [name, new Set<Hook>()])) as Record<HookName, Set<Hook>>;

const urlOf = (href: string): Url => {
  const url = new URL(href, window.location.href);
  return { href: url.href, path: url.pathname, hash: url.hash.slice(1), query: Object.fromEntries(url.searchParams), port: url.port || null };
};
const pageOf = (container: HTMLElement | null, href: string): PageData => ({
  container,
  namespace: container?.dataset.barbaNamespace || "",
  url: urlOf(href),
  html: "",
});

async function run(name: HookName, data: HookData) {
  for (const hook of registered[name])
    try {
      await hook(data);
    } catch (error) {
      console.error(`[router] ${name} hook failed:`, error);
    }
}

let transition: Transition = {};
let prevent: ((args: { el: HTMLAnchorElement; event: Event; href: string }) => boolean) | null = null;
let lastPath = "";
let lastContainer: HTMLElement | null = null;
let started = false;
const ROUTE_TIMEOUT_MS = 15000;

/** Resolves on the next committed route change that leaves `from` (a different pathname), or after the timeout. */
function waitForRoute(from: string) {
  return new Promise<void>((resolve) => {
    const done = () => {
      document.removeEventListener("awk:route", onRoute);
      clearTimeout(timer);
      resolve();
    };
    const onRoute = (event: any) => {
      if (event.detail.pathname !== from) done();
    };
    const timer = setTimeout(done, ROUTE_TIMEOUT_MS);
    document.addEventListener("awk:route", onRoute);
  });
}

/**
 * While a navigation is in flight Next mounts the new page before `beforeEnter` has put it at opacity 0 (the
 * original swaps containers inside Barba, where that order is guaranteed). This rule keeps the fresh container
 * invisible until `beforeEnter` has set its own inline opacity.
 */
const HIDE_STYLE_ID = "awk-route-hide";
function hideIncoming() {
  if (!document.getElementById(HIDE_STYLE_ID)) {
    const style = document.createElement("style");
    style.id = HIDE_STYLE_ID;
    style.textContent = 'html.awk-routing [data-barba="container"] { opacity: 0 !important; }';
    document.head.appendChild(style);
  }
  document.documentElement.classList.add("awk-routing");
}
const showIncoming = () => document.documentElement.classList.remove("awk-routing");

/** The container that is not the one being left (React removes the old one, but not necessarily before we look). */
function incomingContainer(current: HTMLElement | null) {
  const others = [...document.querySelectorAll<HTMLElement>('[data-barba="container"]')].filter((el) => el !== current);
  const shown = others.filter((el) => getComputedStyle(el).display !== "none");
  const next = shown.pop() ?? others.pop() ?? null;
  // A page Next kept alive (hidden) and brings back on back/forward still carries the `display: none` that
  // the leave transition put on it.
  if (next && next.style.display === "none") next.style.display = "";
  return next;
}

/** The page on screen: the last container that is not hidden. */
function visibleContainer() {
  const all = [...document.querySelectorAll<HTMLElement>('[data-barba="container"]')];
  return all.filter((el) => getComputedStyle(el).display !== "none").pop() ?? all.pop() ?? null;
}

async function enterHalf(data: HookData) {
  try {
    data.next.container = incomingContainer(data.current.container);
    data.next.namespace = data.next.container?.dataset.barbaNamespace || "";
    lastPath = window.location.pathname;
    lastContainer = data.next.container;
    await run("beforeEnter", data);
    showIncoming();
    try {
      await transition.enter?.(data);
    } catch (error) {
      console.error("[router] enter failed:", error);
    }
    await run("afterEnter", data);
  } finally {
    showIncoming();
    barba.transitions.isRunning = false;
  }
  await run("after", data);
}

async function leaveHalf(data: HookData) {
  barba.transitions.isRunning = true;
  try {
    await run("before", data);
    await run("beforeLeave", data);
    try {
      await transition.leave?.(data);
    } catch (error) {
      console.error("[router] leave failed:", error);
    }
    await run("afterLeave", data);
  } catch (error) {
    barba.transitions.isRunning = false;
    throw error;
  }
}

/** bundle `Di` */
export const barba = {
  hooks: Object.fromEntries(HOOKS.map((name) => [name, (hook: Hook) => void registered[name].add(hook)])) as unknown as Record<
    HookName,
    (hook: Hook) => void
  >,
  transitions: { isRunning: false },

  init(options: { prevent?: typeof prevent; transitions?: Transition[] } = {}) {
    prevent = options.prevent || null;
    transition = options.transitions?.[0] || {};
    if (started) return;
    started = true;
    lastPath = window.location.pathname;
    lastContainer = visibleContainer();

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      if (link.closest("[data-barba-prevent]")) return;
      const href = link.getAttribute("href") || "";
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return;
      if (href.startsWith("#")) return;
      if (prevent?.({ el: link, event, href })) {
        // Barba swallows a click on the page you are already on; a plain <a> would reload the document.
        if (url.pathname === window.location.pathname && url.search === window.location.search && !url.hash) event.preventDefault();
        return;
      }
      event.preventDefault();
      barba.go(url.href, link, event);
    });

    // Back/forward (or any navigation Next made on its own).
    document.addEventListener("awk:route", (event: any) => {
      if (barba.transitions.isRunning || event.detail.pathname === lastPath) return;
      const data: HookData = {
        current: pageOf(lastContainer, new URL(lastPath, window.location.origin).href),
        next: pageOf(null, window.location.href),
        trigger: "popstate",
      };
      hideIncoming();
      leaveHalf(data)
        .then(() => enterHalf(data))
        .catch((error) => {
          console.error("[router] popstate transition failed:", error);
          showIncoming();
          barba.transitions.isRunning = false;
        });
    });
  },

  /** Navigate to another page with the page transition. `trigger`: the link, "barba" (programmatic) or "popstate". */
  async go(href: string, trigger: any = "barba", event?: Event): Promise<void> {
    if (barba.transitions.isRunning) return;
    const target = new URL(href, window.location.href);
    if (target.pathname === window.location.pathname && target.search === window.location.search) return;
    const data: HookData = {
      current: pageOf(visibleContainer(), window.location.href),
      next: pageOf(null, target.href),
      trigger,
      event,
    };
    const next = (window as any).__awkNext;
    if (!next) {
      window.location.assign(target.href);
      return;
    }
    next.prefetch?.(target.pathname);
    try {
      await leaveHalf(data);
      const arrived = waitForRoute(window.location.pathname);
      hideIncoming();
      next.push(target.pathname + target.search + target.hash);
      await arrived;
      await enterHalf(data);
    } catch (error) {
      console.error("[router] navigation failed:", error);
      showIncoming();
      barba.transitions.isRunning = false;
    }
  },
};
