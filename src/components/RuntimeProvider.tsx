"use client";

/**
 * The seam between React and the ported runtime (src/runtime). Shared file: owned by nobody.
 *  - loads src/runtime/boot.ts once, on the client only (a dynamic import: the runtime touches window at module
 *    top level and must never be evaluated on the server);
 *  - gives the runtime's router (src/runtime/core/router.ts) a way to navigate: window.__awkNext;
 *  - tells it when a navigation has been committed: the `awk:route` event on document.
 */
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

declare global {
  interface Window {
    __awkNext?: { push: (href: string) => void; prefetch: (href: string) => void };
  }
}

export default function RuntimeProvider() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    window.__awkNext = {
      push: (href) => router.push(href, { scroll: false }),
      prefetch: (href) => router.prefetch(href),
    };
  }, [router]);

  useEffect(() => {
    document.dispatchEvent(new CustomEvent("awk:route", { detail: { pathname } }));
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    import("@/runtime/boot").then((runtime) => {
      if (!cancelled) runtime.boot();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
