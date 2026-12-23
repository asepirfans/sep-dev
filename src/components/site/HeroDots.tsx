"use client";

import { useEffect, useRef } from "react";

const IDLE_MS = 3500; // stillness before the chip turns into the portrait
const MORPH_MS = 1500;
const INTRO_MS = 1400;
const REACH = 140; // px around the pointer that reacts
const PIN_PITCH = 0.22; // distance between chip pins, in half chip widths

/** Dot targets: x, y, radius, and distance along a trace (-1 = not a trace). */
type Dots = [number, number, number, number][];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** Where a broken chip splits, top to bottom, in half chip widths. */
const CRACK = [[0.3, -40], [0.3, -1.4], [-0.05, -0.75], [0.22, -0.35], [-0.2, 0.15], [0.12, 0.5], [-0.28, 1.4], [-0.28, 40]];

/** Paints a chip from above, or the circuit board traces that run off its pins. */
function paintChip(pen: CanvasRenderingContext2D, x: number, y: number, size: number, traces: boolean, crack = 0) {
  if (crack) {
    // Both halves of the broken chip, pushed apart along a jagged line
    for (const side of [-1, 1]) {
      pen.save();
      pen.setTransform(size, 0, 0, size, x + side * crack * size, y + side * crack * 0.7 * size);
      pen.rotate(side * crack * 0.5);
      pen.beginPath();
      CRACK.forEach(([cx, cy]) => pen.lineTo(cx, cy));
      pen.lineTo(side * 40, 40);
      pen.lineTo(side * 40, -40);
      pen.clip();
      paintParts(pen, traces);
      pen.restore();
    }
  } else {
    pen.setTransform(size, 0, 0, size, x, y);
    paintParts(pen, traces);
  }
  pen.resetTransform();
}

/** Coordinates are in half chip widths, measured from the centre. */
function paintParts(pen: CanvasRenderingContext2D, traces: boolean) {
  const grey = (value: number) => `rgb(${value},${value},${value})`;
  const pins = 8;
  const pinAt = (index: number) => (index - (pins - 1) / 2) * PIN_PITCH;

  for (let side = 0; side < 4; side++) {
    pen.save();
    pen.rotate((side * Math.PI) / 2); // each side is drawn as if it were the right one
    for (let i = 0; i < pins; i++) {
      const v = pinAt(i);
      if (!traces) {
        pen.fillStyle = grey(255);
        pen.fillRect(1.05, v - 0.06, 0.24, 0.12);
        continue;
      }
      // Straight out, a 45 degree bend that fans out, then on to a via or off screen
      const fan = (i - (pins - 1) / 2) * 0.24;
      const bend = 1.95 - Math.abs(fan) * 0.55;
      const end = i % 3 === 1 ? 3 + ((i * 7 + side * 3) % 5) * 0.45 : 12;
      pen.strokeStyle = "#fff";
      pen.lineWidth = 0.05;
      pen.beginPath();
      pen.moveTo(1.34, v);
      pen.lineTo(bend, v);
      pen.lineTo(bend + Math.abs(fan), v + fan);
      pen.lineTo(end, v + fan);
      pen.stroke();
      if (end < 12) {
        pen.lineWidth = 0.06;
        pen.beginPath();
        pen.arc(end + 0.1, v + fan, 0.1, 0, Math.PI * 2);
        pen.stroke();
      }
    }
    pen.restore();
  }

  if (!traces) {
    const square = (half: number, value: number) => {
      pen.fillStyle = grey(value);
      pen.fillRect(-half, -half, half * 2, half * 2);
    };
    square(1, 255);
    square(0.92, 40);
    square(0.56, 0);
    square(0.5, 255);
    // Light falls across the core from the top left
    const shine = pen.createLinearGradient(-0.5, -0.5, 0.5, 0.5);
    shine.addColorStop(0, grey(255));
    shine.addColorStop(1, grey(95));
    pen.fillStyle = shine;
    pen.fillRect(-0.42, -0.42, 0.84, 0.84);
    // The mark real chips have beside pin one
    pen.fillStyle = grey(255);
    pen.beginPath();
    pen.arc(-0.74, -0.74, 0.08, 0, Math.PI * 2);
    pen.fill();
  }
}

interface HeroDotsProps {
  /** Square picture on black, shown when the visitor is still; brighter means bigger dots. */
  portrait?: string;
  /** Draws the chip split in two, with power that comes and goes. */
  broken?: boolean;
}

/**
 * A computer chip drawn in halftone dots, filling its positioned parent above
 * the <h1>. When nothing moves for a moment the dots fly into the portrait.
 */
export function HeroDots({ portrait, broken = false }: HeroDotsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const parent = canvas.parentElement!;
    const heading = parent.querySelector("h1")!;
    const context = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let chip: Dots = [];
    let face: Dots = []; // empty until the photo has loaded
    let photo: HTMLImageElement | null = null;
    // Every dot travels from "from" to "to"; both have the same length
    let from: Dots = [];
    let to: Dots = [];
    let morphStart = -Infinity;
    let showsFace = false;
    let changedAt = 0;
    let lastActive = performance.now();
    let started = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, strength: 0, active: false };

    const sample = (columns: number, rows: number, paint: (pen: CanvasRenderingContext2D) => void) => {
      const small = document.createElement("canvas");
      small.width = Math.max(1, columns);
      small.height = Math.max(1, rows);
      const pen = small.getContext("2d", { willReadFrequently: true })!;
      paint(pen);
      return pen.getImageData(0, 0, small.width, small.height).data;
    };

    const layout = () => {
      if (!heading.offsetParent) return; // the router hides pages that were left
      width = parent.clientWidth;
      height = parent.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const large = width >= 760;
      const ceiling = 76; // below the menu
      const floor = heading.offsetTop + heading.offsetParent!.getBoundingClientRect().top - parent.getBoundingClientRect().top;
      const room = floor - ceiling;

      // Chip
      const cell = width >= 1600 ? 6 : large ? 5 : 4.5;
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      // Whole dots between pins, so that every pin comes out the same
      const size = Math.max(1, Math.floor((Math.min(room * 0.36, width * 0.29) / cell) * PIN_PITCH)) / PIN_PITCH;
      const centerX = Math.round((width * (large ? 0.6 : 0.5)) / cell);
      const centerY = Math.round((ceiling + room * 0.5) / cell);
      const body = sample(columns, rows, (pen) => paintChip(pen, centerX, centerY, size, false, broken ? 0.13 : 0));
      const lines = sample(columns, rows, (pen) => paintChip(pen, centerX, centerY, size, true, broken ? 0.13 : 0));
      chip = [];
      for (let i = 0; i < columns * rows; i++) {
        const x = ((i % columns) + 0.5) * cell;
        const y = (Math.floor(i / columns) + 0.5) * cell;
        const fade = clamp((y - 56) / 60) * clamp((floor + 30 - y) / 90);
        if (!fade) continue;
        if (body[i * 4 + 3] > 100) {
          const radius = Math.pow(body[i * 4] / 255, 0.8) * cell * 0.5 * fade;
          if (radius > 0.3) chip.push([x, y, radius, -1]);
        } else if (lines[i * 4 + 3] > 40) {
          const away = Math.hypot(x / cell - centerX, y / cell - centerY) / size;
          chip.push([x, y, (lines[i * 4 + 3] / 255) * cell * 0.4 * fade, away]);
        }
      }

      const left = heading.getBoundingClientRect().left - parent.getBoundingClientRect().left;

      // Portrait, in finer dots and standing on the heading
      face = [];
      if (photo) {
        const picture = photo;
        const grain = large ? 4 : 3;
        const side = Math.floor(Math.min(room, width - left * 2) / grain);
        const pixels = sample(side, side, (pen) => {
          pen.imageSmoothingQuality = "high";
          pen.drawImage(picture, 0, 0, side, side);
        });
        const startX = centerX * cell - (side * grain) / 2;
        const startY = floor - side * grain;
        for (let i = 0; i < side * side; i++) {
          const row = Math.floor(i / side);
          const fade = clamp((side - row) / (side * 0.16));
          const radius = Math.pow(pixels[i * 4] / 255, 0.7) * grain * 0.52 * fade;
          if (radius > 0.2) face.push([startX + ((i % side) + 0.5) * grain, startY + (row + 0.5) * grain, radius, -1]);
        }
      }

      // Neighbours stay neighbours in flight when both ends are in reading order
      [chip, face].forEach((set) => set.sort((a, b) => a[0] - b[0] || a[1] - b[1]));
      const total = Math.max(chip.length, face.length);
      const spread = (set: Dots): Dots =>
        Array.from({ length: set.length ? total : 0 }, (_, i) => set[Math.floor((i * set.length) / total)]);
      chip = spread(chip);
      face = spread(face);
      from = to = showsFace ? face : chip;
      morphStart = -Infinity;
    };

    /** Position of one dot during a morph. */
    const place = (index: number, now: number): [number, number, number, number] => {
      const a = from[index];
      const b = to[index];
      const raw = (now - morphStart) / MORPH_MS;
      if (raw >= 1.4 || a === b) return b;
      const noise = Math.sin(index * 12.9898) * 43758.5453;
      const random = noise - Math.floor(noise);
      const t = smooth(clamp(raw - random * 0.4));
      const arc = Math.sin(t * Math.PI) * (random - 0.5) * 220;
      return [
        a[0] + (b[0] - a[0]) * t + arc * 0.5,
        a[1] + (b[1] - a[1]) * t + arc,
        a[2] + (b[2] - a[2]) * t,
        t > 0.5 ? b[3] : a[3],
      ];
    };

    const morph = (toFace: boolean, now: number) => {
      const goal = toFace ? face : chip;
      if (!goal.length || !to.length) return;
      from = to.map((_, index) => place(index, now));
      to = goal;
      morphStart = now;
      showsFace = toFace;
      changedAt = now;
    };

    const draw = (now: number) => {
      started ||= now;
      if (!reduced) {
        const idle = now - lastActive > IDLE_MS && now - started > INTRO_MS + 1500;
        if (idle && !showsFace) morph(true, now);
        else if (!idle && showsFace && now - changedAt > 600) morph(false, now);
      }
      const intro = reduced ? 1 : clamp((now - started) / INTRO_MS);
      // Power on the right side fails for a moment now and then
      const flicker = Math.sin(now * 0.0031) + Math.sin(now * 0.0173) > 0.55 ? 1 : 0.25;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.1;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      context.beginPath();
      let last: [number, number, number, number] | null = null;
      for (let index = 0; index < to.length; index++) {
        const dot = place(index, now);
        if (dot === last) continue; // several dots can share one target
        last = dot;
        let [x, y, radius] = dot;
        // Light travels outwards along the traces
        if (dot[3] >= 0) radius *= reduced ? 0.8 : 0.6 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(dot[3] * 1.8 - now * 0.0024), 4);
        if (broken && !reduced && x > width * 0.6 && dot[3] >= 0) radius *= flicker;
        if (intro < 1) radius *= smooth(clamp(intro * 1.7 - (x / width) * 0.7));
        if (pointer.strength > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < REACH) {
            const push = (1 - distance / REACH) ** 2 * pointer.strength;
            x += (dx / distance) * push * 34;
            y += (dy / distance) * push * 34;
            radius *= 1 + push * 0.7;
          }
        }
        if (radius < 0.2) continue;
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
      context.fill();
      frame = visible && !reduced ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (!frame && visible && to.length) frame = requestAnimationFrame(draw);
    };

    const active = () => {
      lastActive = performance.now();
    };
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      // Browsers also report moves while the mouse lies still
      if (Math.hypot(x - pointer.x, y - pointer.y) < 3) return;
      pointer.x = x;
      pointer.y = y;
      pointer.active = event.pointerType === "mouse" && y < height;
      active();
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) active();
      wake();
    });
    const resize = new ResizeObserver(() => {
      if (parent.clientWidth === width && parent.clientHeight === height) return;
      layout();
      wake();
    });
    let cancelled = false;
    document.fonts.load(`700 100px ${getComputedStyle(canvas).fontFamily}`).finally(() => {
      if (cancelled) return;
      layout();
      resize.observe(parent);
      seen.observe(canvas);
    });
    const picture = new Image();
    if (portrait) picture.src = portrait;
    // Without the picture the chip simply stays
    picture.decode().then(() => {
      if (cancelled) return;
      photo = picture;
      if (!width) return;
      layout();
      wake(); // laying out clears the canvas
    }, () => {});
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", active, { passive: true });
    window.addEventListener("keydown", active);
    window.addEventListener("pointerdown", active);
    parent.addEventListener("pointerleave", onLeave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", active);
      window.removeEventListener("keydown", active);
      window.removeEventListener("pointerdown", active);
      parent.removeEventListener("pointerleave", onLeave);
    };
  }, [portrait, broken]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
