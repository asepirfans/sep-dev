"use client";

import { useEffect, useRef } from "react";

const REACH = 120; // px around the pointer that reacts
const INTRO_MS = 1600;

/** The name set in halftone dots, with a slow wave and dots that dodge the pointer. */
export function DotName({ name }: { name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: { x: number; y: number; size: number }[] = [];
    let width = 0;
    let height = 0;
    let cell = 5;
    let frame = 0;
    let started = 0;
    let visible = false;
    const pointer = { x: 0, y: 0, strength: 0, active: false };

    const layout = () => {
      width = canvas.parentElement!.clientWidth;
      // One line where there is room, otherwise one word per line
      const lines = width >= 760 ? [name] : name.split(" ");
      cell = width >= 760 ? Math.max(4.5, width / 250) : 3.6;
      const columns = Math.floor(width / cell);
      const family = getComputedStyle(canvas).fontFamily;

      const small = document.createElement("canvas");
      const pen = small.getContext("2d", { willReadFrequently: true })!;
      pen.font = `700 100px ${family}`;
      const widest = Math.max(...lines.map((line) => pen.measureText(line).width));
      const size = (columns / widest) * 100;
      const lineHeight = size * 0.92;
      const rows = Math.ceil(lineHeight * (lines.length - 1) + size * 1.05);
      small.width = columns;
      small.height = rows;
      pen.font = `700 ${size}px ${family}`;
      pen.fillStyle = "#fff";
      lines.forEach((line, index) => pen.fillText(line, 0, size * 0.8 + index * lineHeight));

      const pixels = pen.getImageData(0, 0, columns, rows).data;
      dots = [];
      for (let i = 0; i < columns * rows; i++) {
        const ink = pixels[i * 4 + 3] / 255;
        if (ink < 0.12) continue;
        dots.push({ x: ((i % columns) + 0.5) * cell, y: (Math.floor(i / columns) + 0.5) * cell, size: ink * cell * 0.52 });
      }

      height = rows * cell;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.height = `${height}px`;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      started ||= now;
      const intro = reduced ? 1 : Math.min(1, (now - started) / INTRO_MS);
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.12;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      context.beginPath();
      for (const dot of dots) {
        let { x, y, size } = dot;
        if (intro < 1) {
          const t = Math.min(1, Math.max(0, intro * 1.8 - (x / width) * 0.8));
          size *= t * t * (3 - 2 * t);
        }
        if (!reduced) size *= 0.9 + 0.18 * Math.sin(x * 0.009 + y * 0.012 - now * 0.0016);
        if (pointer.strength > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < REACH) {
            const push = (1 - distance / REACH) ** 2 * pointer.strength * 38;
            x += (dx / distance) * push;
            y += (dy / distance) * push;
          }
        }
        if (size < 0.2) continue;
        context.moveTo(x + size, y);
        context.arc(x, y, size, 0, Math.PI * 2);
      }
      context.fill();
      frame = visible && !reduced ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (!frame && visible && dots.length) frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    // Only runs while the name is on screen
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const resize = new ResizeObserver(() => {
      if (canvas.parentElement!.clientWidth === width) return;
      layout();
      wake();
    });
    let cancelled = false;
    document.fonts.load(`700 100px ${getComputedStyle(canvas).fontFamily}`).finally(() => {
      if (cancelled) return;
      layout();
      resize.observe(canvas.parentElement!);
      seen.observe(canvas);
    });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [name]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />;
}
