/**
 * core/stub — helper for the foundation stubs of the singletons (AwkCursor, AwkAudioPlayer, ...).
 * Any member the stub class does not declare reads as a no-op function, so code written against the real
 * class runs before the real class is ported. Delete the import once a module is ported.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const noop = () => undefined;

export function stubInstance<T extends object>(target: T): T {
  return new Proxy(target, {
    get(obj: any, key) {
      if (key in obj) return obj[key];
      if (typeof key === "symbol" || key === "then") return undefined;
      return noop;
    },
  });
}
