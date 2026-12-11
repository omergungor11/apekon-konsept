/**
 * core/dom — bundle L6265–6314 (+ `Vf`, L39).
 * A cached querySelectorAll that is dropped on any DOM change, and one MutationObserver whose added
 * top-level elements are handed, once a frame, to every subscriber.
 */
type AddedHandler = (added: Element[]) => void;

const handlers = new Set<AddedHandler>(); // ay
let pending = new Set<Element>(); // ly
let dirty = false; // Xm
let frame = 0; // cy
let observer: MutationObserver | null = null; // s_
const cache = new Map<string, Element[]>(); // Ag

/** bundle `ak` */
function flush() {
  frame = 0;
  const batch = pending;
  pending = new Set();
  dirty = false;
  const roots: Element[] = [];
  for (const el of batch) {
    if (!el.isConnected) continue;
    let nested = false;
    for (let p = el.parentElement; p; p = p.parentElement)
      if (batch.has(p)) {
        nested = true;
        break;
      }
    if (!nested) roots.push(el);
  }
  handlers.forEach((handler) => {
    try {
      handler(roots);
    } catch (error) {
      console.error("DOM change handler failed:", error);
    }
  });
}

/** bundle `sC` */
function watch() {
  if (observer) return;
  observer = new MutationObserver((records) => {
    if (cache.size) cache.clear();
    for (const record of records) {
      if (record.removedNodes.length) dirty = true;
      for (const node of record.addedNodes)
        if (node.nodeType === 1) {
          pending.add(node as Element);
          dirty = true;
        }
    }
    if (dirty && !frame) frame = requestAnimationFrame(flush);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

/** bundle `Si` — querySelectorAll as an array, cached until the DOM changes. */
export function qsaCached<T extends Element = HTMLElement>(selector: string): T[] {
  watch();
  let found = cache.get(selector);
  if (!found) {
    found = [...document.querySelectorAll(selector)];
    cache.set(selector, found);
  }
  return found as T[];
}

/** bundle `qf` — subscribe to DOM additions/removals (called once a frame with the added roots). Returns the unsubscribe. */
export function onDomAdded(handler: AddedHandler): () => void {
  handlers.add(handler);
  watch();
  return () => handlers.delete(handler);
}

/** bundle `qx` — of these elements and their descendants, the ones matching the selector. */
export const matchingWithin = (elements: Element[], selector: string): Element[] =>
  elements.flatMap((el) => [...(el.matches(selector) ? [el] : []), ...el.querySelectorAll(selector)]);

/** bundle `Vf` — run once the window has loaded. */
export function onWindowLoad(run: () => void) {
  if (document.readyState === "complete") run();
  else window.addEventListener("load", () => run(), { once: true });
}

/** The page being shown: the last `[data-barba="container"]` (the original keeps the name; see core/router). */
export const currentContainer = (): HTMLElement | null =>
  [...document.querySelectorAll<HTMLElement>('[data-barba="container"]')].pop() ?? null;
