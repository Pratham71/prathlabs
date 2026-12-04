"use client";

import { useEffect, useRef } from "react";

export const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// One orchestrated moment per section: the element gets data-reveal="armed" while it waits below the
// fold (CSS holds its pieces back), then "on" when it scrolls into view (CSS plays them in). Something
// already on screen when the page loads, or any page under reduced motion, is left exactly as the
// server rendered it. `onShow` runs once, as it starts to play.
export function useReveal<T extends HTMLElement>(onShow?: () => void, opts: { playIfVisible?: boolean } = {}) {
  const ref = useRef<T>(null);
  const show = useRef(onShow);
  useEffect(() => {
    show.current = onShow;
  });
  const playIfVisible = !!opts.playIfVisible;
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || typeof IntersectionObserver === "undefined") return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (first) {
          first = false;
          if (e.isIntersecting && !playIfVisible) return io.disconnect();
          if (!e.isIntersecting) return el.setAttribute("data-reveal", "armed");
        }
        if (!e.isIntersecting) return;
        io.disconnect();
        el.setAttribute("data-reveal", "on");
        show.current?.();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playIfVisible]);
  return ref;
}
