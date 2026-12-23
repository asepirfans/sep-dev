"use client";

import { useEffect, useRef } from "react";

/** A rubber stamp that hits the page when it scrolls into view and shakes its data-stamped ancestor. */
export function Stamp({ text, note }: { text: string; note: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stamp = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stamp.style.opacity = "0";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        stamp.style.opacity = "";
        stamp.animate(
          [
            { opacity: 0, transform: "rotate(4deg) scale(2.8)" },
            { opacity: 1, transform: "rotate(-9deg) scale(0.94)", offset: 0.75 },
            { opacity: 1, transform: "rotate(-9deg) scale(1)" },
          ],
          { duration: 340, easing: "cubic-bezier(0.7, 0, 0.9, 0.5)" },
        );
        stamp.closest("[data-stamped]")?.animate(
          [[0, 0], [0, 7], [-4, -4], [3, 2], [-1, -1], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })),
          { duration: 260, delay: 250 },
        );
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.6 },
    );
    seen.observe(stamp);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="stamp">
      <span className="stamp-text">{text}</span>
      <span className="stamp-note">{note}</span>
    </div>
  );
}
