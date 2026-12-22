"use client";

import { useEffect, useRef } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

interface ScrollMotionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Feeds the scroll position to CSS. Each descendant with data-motion gets
 *   --in    0 to 1 while its top travels from the bottom of the screen upwards
 *   --pass  0 to 1 while it moves through the screen (or while it is pinned)
 * Styles default to 1, so content is complete without this script.
 * Transform children of a data-motion element, never the element itself.
 */
export function ScrollMotion({ children, className }: ScrollMotionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current!;
    const current = new WeakMap<Element, [number, number]>();
    let frame = 0;
    let previous = 0;

    const tick = (now: number) => {
      const ease = 1 - Math.exp(-Math.min(50, now - previous) / 90);
      previous = now;
      const screen = window.innerHeight;
      let moving = false;

      const items = [...root.querySelectorAll<HTMLElement>("[data-motion]")];
      const boxes = items.map((item) => item.getBoundingClientRect());
      items.forEach((item, index) => {
        const { top, height } = boxes[index];
        const goalIn = clamp((screen - top) / (screen * 0.8));
        const goalPass =
          item.dataset.motion === "pin"
            ? clamp(-top / Math.max(1, height - screen))
            : clamp((screen * 0.6 - top) / height);
        const [lastIn, lastPass] = current.get(item) ?? [goalIn, goalPass];
        let nextIn = lastIn + (goalIn - lastIn) * ease;
        let nextPass = lastPass + (goalPass - lastPass) * ease;
        if (Math.abs(goalIn - nextIn) + Math.abs(goalPass - nextPass) < 0.001) {
          nextIn = goalIn;
          nextPass = goalPass;
        } else moving = true;
        if (current.has(item) && nextIn === lastIn && nextPass === lastPass) return;
        current.set(item, [nextIn, nextPass]);
        item.style.setProperty("--in", nextIn.toFixed(4));
        item.style.setProperty("--pass", nextPass.toFixed(4));
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(wake);
    resize.observe(root);
    // Content can change without changing size, such as a filtered list
    const content = new MutationObserver(wake);
    content.observe(root, { childList: true, subtree: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      content.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
