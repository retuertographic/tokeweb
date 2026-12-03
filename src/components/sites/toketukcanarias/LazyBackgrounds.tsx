"use client";

import { useEffect } from "react";

/**
 * Below-the-fold CSS background images ([data-lazy-bg]) are held back by CSS until the
 * section gets close to the viewport; this marks them with data-bg-ready at that point.
 */
export function LazyBackgrounds() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.bgReady = "";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "800px 0px" },
    );
    const observeAll = () => document.querySelectorAll("[data-lazy-bg]:not([data-bg-ready])").forEach((el) => io.observe(el));
    observeAll();
    // Pages change under the persistent shell on client-side navigation.
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
