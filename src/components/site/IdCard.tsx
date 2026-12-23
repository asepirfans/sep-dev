"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { QrShape } from "@/lib/utils/qr";

const SEGMENTS = 8; // straight pieces the strap is made of
const STEP = 1 / 120; // seconds per physics step
const GRAVITY = 3200; // px per second squared
const DRAG = 0.987; // speed kept after each step
const TOP_SPEED = 11; // px per step; faster falls make the card tumble when the strap goes tight
const STRETCH = 1.25; // how far the strap gives while it is pulled
const SPREAD = 3; // how far the two layers of the strap lie apart at the top
const BREEZE = 110; // px per second squared, keeps the card from hanging dead still
const SAG = 3; // px the menu link gives under the weight of the card
const WOUND_UP = [40, 110]; // shortest and longest strap once it is wound up
const SMALL = "(max-width: 1023px) and (min-height: 480px)"; // same as .badge-scene
const CLICK_PX = 6; // less movement than this is a click

interface Point {
  x: number;
  y: number;
  /** Where it was one step ago; the difference is its speed. */
  px: number;
  py: number;
}

const at = (x: number, y: number): Point => ({ x, y, px: x, py: y });

interface IdCardProps {
  name: string;
  role: string;
  /** Opens a WhatsApp chat; the back of the card shows it. */
  qr: QrShape;
}

/**
 * An ID card on a strap that hangs from the current page's link in the menu.
 * The strap loops over the link's underline and drags the link along.
 * On small screens scrolling winds the strap up and shrinks the card (--up).
 * The card drops in, can be pulled and thrown, and turns over on a click.
 */
export function IdCard({ name, role, qr }: IdCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const turnRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const root = rootRef.current!;
    const card = cardRef.current!;
    const turn = turnRef.current!;
    const strap = root.querySelector("svg")!;
    const header = document.querySelector("header");
    const link = header?.querySelector<HTMLElement>('a[aria-current="page"]');

    // The page runs behind the menu bar, so a copy of the strap in front of the
    // bar shows the part between the link and the bar's lower edge
    const front = strap.cloneNode(true) as SVGSVGElement;
    front.querySelector("#id-strap")!.id = "id-strap-over";
    front.querySelector("textPath")!.setAttribute("href", "#id-strap-over");
    front.setAttribute("class", "pointer-events-none fixed z-50 overflow-visible");
    if (header && link) header.parentElement!.append(front);
    const folds = [strap, front].map((svg) => svg.querySelector<SVGRectElement>("[data-fold]")!);
    const crimp = strap.querySelector<SVGGElement>("[data-crimp]")!;
    front.querySelector("[data-crimp]")!.remove();
    const bands = [strap, front].map((svg) => [...svg.querySelectorAll<SVGPathElement>("[data-strap]")]);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let anchorX = 0;
    let anchorY = 0;
    let hook = 0; // height of the link's underline on the screen
    let length = 0;
    let cardHeight = 0;
    // On small screens the scene goes from the full to the wound up size
    const scene = root.closest<HTMLElement>("[data-motion]");
    const below = scene?.querySelector<HTMLElement>("[data-below-card]");
    const beside = scene?.querySelector<HTMLElement>("[data-beside-card]");
    let fullLength = 0;
    let fullHeight = 0;
    let smallest = 1;
    let shortest = 0;
    let scale = 1;
    let up = -1;
    let points: Point[] = [];
    let foot = at(0, 0); // the bottom of the card, which gives it its angle
    let frame = 0;
    let previous = 0;
    let owed = 0;
    let visible = false;
    let dropped = false;
    let twist = 0;
    let time = 0;
    let sag = 0;
    let sagSpeed = 0;
    // The pointer, and the spot on the card it holds (from the clip, card upright)
    let grab: { id: number; x: number; y: number; dx: number; dy: number; startX: number; startY: number } | null = null;

    const hang = () => {
      points = Array.from({ length: SEGMENTS + 1 }, (_, i) => at(anchorX, anchorY + (length * i) / SEGMENTS));
      foot = at(anchorX, anchorY + length + cardHeight);
    };

    /** Folded up behind the menu bar and tilted, ready to fall. */
    const lift = () => {
      const top = anchorY - cardHeight;
      points = Array.from({ length: SEGMENTS + 1 }, (_, i) => at(anchorX + i * 3, i ? top : anchorY));
      const clip = points[SEGMENTS];
      foot = at(clip.x + cardHeight * 0.3, clip.y + cardHeight * 0.954);
    };

    const measure = () => {
      if (link) link.style.transform = "";
      const box = root.getBoundingClientRect();
      const word = link?.getBoundingClientRect();
      anchorX = word ? word.left + word.width / 2 - box.left : root.clientWidth / 2;
      // The link has 12px of padding below its text; the underline ends just under it
      hook = word ? word.bottom - 12.5 : 0;
      anchorY = hook;
      fullHeight = card.offsetHeight;
      // Hangs a bit above the middle, always with some strap in view
      const small = window.matchMedia(SMALL).matches;
      fullLength = Math.max(root.clientHeight < 480 ? 60 : small ? 70 : 110, (root.clientHeight - fullHeight) * (small ? 0.5 : 0.64) - anchorY);
      // Wound up, it fits above the text and next to the name
      smallest = 1;
      if (small && below && beside) {
        const room = below.offsetTop - anchorY - 32;
        const half = anchorX - beside.offsetLeft - beside.offsetWidth - 18;
        smallest = Math.min(0.75, Math.max(0.35, Math.min((room - WOUND_UP[0]) / fullHeight, (half * 2) / card.offsetWidth)));
        shortest = Math.min(WOUND_UP[1], Math.max(WOUND_UP[0], room - fullHeight * smallest));
      }
      up = -1;
      wind();
    };

    const wind = () => {
      const passed = reduced ? 1 : Number(scene?.style.getPropertyValue("--pass") || 0);
      const share = smallest < 1 ? Math.min(1, passed / 0.3) : 0;
      const next = share * share * (3 - 2 * share);
      if (next === up) return;
      up = next;
      scale = 1 + (smallest - 1) * up;
      cardHeight = fullHeight * scale;
      length = fullLength + (shortest - fullLength) * up;
      scene?.style.setProperty("--up", up.toFixed(4));
    };

    /** Pulls two points towards the given distance; the lighter one gives more. */
    const hold = (a: Point, b: Point, distance: number, shareA: number, shareB: number, ropeOnly = false) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const now = Math.hypot(dx, dy) || 0.001;
      if (ropeOnly && now < distance) return; // a strap can fold but not push
      const pull = (now - distance) / now / (shareA + shareB || 1);
      a.x += dx * pull * shareA;
      a.y += dy * pull * shareA;
      b.x -= dx * pull * shareB;
      b.y -= dy * pull * shareB;
    };

    const step = () => {
      const clip = points[SEGMENTS];
      time += STEP;
      const breeze = BREEZE * (Math.sin(time * 1.3) + 0.6 * Math.sin(time * 0.57 + 1)) * STEP * STEP;
      const falling = clip.y - clip.py;
      for (const point of [...points.slice(1), foot]) {
        let vx = (point.x - point.px) * DRAG;
        let vy = (point.y - point.py) * DRAG;
        const slow = Math.min(1, TOP_SPEED / (Math.hypot(vx, vy) || 1));
        vx *= slow;
        vy *= slow;
        point.px = point.x;
        point.py = point.y;
        point.x += vx + (point === foot ? breeze : 0);
        point.y += vy + GRAVITY * STEP * STEP;
      }
      if (grab) {
        // Move the clip so that the held spot stays under the pointer
        const angle = Math.atan2(clip.x - foot.x, foot.y - clip.y);
        let x = grab.x - (grab.dx * Math.cos(angle) - grab.dy * Math.sin(angle));
        let y = grab.y - (grab.dx * Math.sin(angle) + grab.dy * Math.cos(angle));
        const reach = Math.hypot(x - anchorX, y - anchorY);
        const limit = length * STRETCH;
        if (reach > limit) {
          x = anchorX + ((x - anchorX) / reach) * limit;
          y = anchorY + ((y - anchorY) / reach) * limit;
        }
        clip.x += (x - clip.x) * 0.35;
        clip.y += (y - clip.y) * 0.35;
      }
      const taut = grab ? Math.max(1, Math.hypot(clip.x - anchorX, clip.y - anchorY) / length) : 1;
      const piece = (length / SEGMENTS) * taut;
      for (let round = 0; round < 14; round++) {
        for (let i = 0; i < SEGMENTS; i++) {
          const last = i === SEGMENTS - 1;
          hold(points[i], points[i + 1], piece, i ? 1 : 0, last ? (grab ? 0 : 0.2) : 1, true);
        }
        hold(clip, foot, cardHeight, grab ? 0 : 0.5, 0.5);
      }
      // The link is on a spring: it jerks when the strap goes tight and gives while it is pulled
      const jerk = Math.max(0, falling - (clip.y - clip.py) - 0.5);
      const load = clip.y > anchorY + length * 0.7 ? SAG : 0;
      sagSpeed += (load + (taut - 1) * 30 - sag) * 0.02 + jerk * 0.09;
      sagSpeed *= 0.93;
      sag = Math.min(12, Math.max(-3, sag + sagSpeed));
      points[0].y = anchorY + sag;
    };

    const paint = () => {
      const clip = points[SEGMENTS];
      const angle = Math.atan2(clip.x - foot.x, foot.y - clip.y);
      card.style.transform = `translate(${clip.x - card.offsetWidth / 2}px, ${clip.y}px) rotate(${angle}rad) scale(${scale.toFixed(4)})`;
      const end = points[SEGMENTS - 1];
      const lean = Math.atan2(end.x - clip.x, clip.y - end.y);
      crimp.setAttribute("transform", `translate(${clip.x.toFixed(1)} ${clip.y.toFixed(1)}) rotate(${(lean * 57.3).toFixed(1)}) scale(${scale.toFixed(3)})`);
      const start = Math.atan2(points[0].x - points[1].x, points[1].y - points[0].y);
      const tilt = Math.max(-1, Math.min(1, start)) * 57.3;
      folds.forEach((fold) =>
        fold.setAttribute("transform", `translate(${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}) rotate(${(tilt * 0.6).toFixed(1)})`),
      );
      if (link) link.style.transform = `translateY(${sag.toFixed(2)}px) rotate(${(tilt * 0.1).toFixed(2)}deg)`;
      turn.style.transform = `rotateY(${twist.toFixed(2)}deg)`;
      // Two bands: apart at the top, together at the clip
      [0, 1].forEach((index) => {
        const side = index ? 1 : -1;
        const line = points.map((point, i) => [point.x + side * SPREAD * (1 - i / SEGMENTS), point.y]);
        let path = `M${line[0][0].toFixed(1)} ${line[0][1].toFixed(1)}`;
        for (let i = 1; i < SEGMENTS; i++) {
          const [x, y] = line[i];
          const [nextX, nextY] = i === SEGMENTS - 1 ? line[i + 1] : [(x + line[i + 1][0]) / 2, (y + line[i + 1][1]) / 2];
          path += `Q${x.toFixed(1)} ${y.toFixed(1)} ${nextX.toFixed(1)} ${nextY.toFixed(1)}`;
        }
        bands.forEach((pair) => pair[index].setAttribute("d", path));
      });
    };

    /** Keeps the copy on top of the strap while the page scrolls. */
    const align = () => {
      const box = root.getBoundingClientRect();
      const bar = header?.getBoundingClientRect().bottom ?? 0;
      front.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;clip-path:inset(${hook - box.top - 7}px -100vw ${box.bottom - bar}px)`;
    };

    const tick = (now: number) => {
      owed = Math.min(owed + (now - previous) / 1000, 0.05);
      previous = now;
      wind();
      while (owed >= STEP) {
        step();
        owed -= STEP;
      }
      // The card turns a little into the direction it swings
      const goal = Math.max(-28, Math.min(28, (foot.x - foot.px) * 5));
      twist += (goal - twist) * 0.12;
      paint();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame || reduced || !visible) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const local = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top];
    };
    const onDown = (event: PointerEvent) => {
      draggedRef.current = false;
      if (reduced || event.button !== 0 || grab) return;
      const [x, y] = local(event);
      const clip = points[SEGMENTS];
      const angle = Math.atan2(clip.x - foot.x, foot.y - clip.y);
      const dx = x - clip.x;
      const dy = y - clip.y;
      grab = {
        id: event.pointerId,
        x,
        y,
        dx: dx * Math.cos(angle) + dy * Math.sin(angle),
        dy: dy * Math.cos(angle) - dx * Math.sin(angle),
        startX: event.clientX,
        startY: event.clientY,
      };
      card.setPointerCapture(event.pointerId);
      wake();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== grab?.id) return;
      [grab.x, grab.y] = local(event);
      if (Math.hypot(event.clientX - grab.startX, event.clientY - grab.startY) > CLICK_PX) draggedRef.current = true;
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId === grab?.id) grab = null;
    };

    const resize = new ResizeObserver(() => {
      if (!root.clientWidth) return; // the router hides pages that were left
      measure();
      if (dropped || reduced) hang();
      else lift();
      align();
      paint();
      root.style.visibility = "visible";
      wake();
    });
    resize.observe(root);
    if (link) resize.observe(link); // its width changes when the font arrives
    window.addEventListener("scroll", align, { passive: true });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      dropped = true;
      wake();
    });
    seen.observe(root);
    card.addEventListener("pointerdown", onDown);
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerup", onUp);
    card.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", align);
      front.remove();
      if (link) link.style.transform = "";
      card.removeEventListener("pointerdown", onDown);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerup", onUp);
      card.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={rootRef} className="invisible absolute inset-0">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="id-metal">
            <stop offset="0" stopColor="#7d7d7d" />
            <stop offset="0.35" stopColor="#f6f6f6" />
            <stop offset="0.65" stopColor="#bdbdbd" />
            <stop offset="1" stopColor="#6b6b6b" />
          </linearGradient>
        </defs>
        <path data-strap="" className="id-strap" />
        <path data-strap="" id="id-strap" className="id-strap id-strap-front" />
        <text className="id-strap-text" dy="0.34em">
          <textPath href="#id-strap" startOffset="90%" textAnchor="end">
            {`${name}   ${name}   ${name}   `}
          </textPath>
        </text>
        {/* Where the strap folds over the underline */}
        <rect data-fold="" x="-11" y="-5.5" width="22" height="9" rx="3" fill="#5a5a5a" />
        {/* The metal end that holds both layers together; it leans with the strap */}
        <g data-crimp="">
          <rect x="-13.5" y="-17" width="27" height="15" rx="2.5" fill="url(#id-metal)" />
          <path d="M-13.5 -12.5h27M-13.5 -6.5h27" stroke="#000" strokeOpacity="0.28" />
          <rect x="-4.5" y="-3" width="9" height="8" rx="2" fill="url(#id-metal)" />
        </g>
      </svg>
      <button
        ref={cardRef}
        type="button"
        className="id-card"
        aria-label={flipped ? "ID card, back. Turn over" : "ID card, front. Turn over"}
        onClick={() => {
          if (!draggedRef.current) setFlipped(!flipped);
          draggedRef.current = false;
        }}
      >
        {/* The ring that goes into the punched hole */}
        <svg aria-hidden="true" className="id-ring" viewBox="0 0 24 50" fill="none">
          <path d="M5 47V13a7 7 0 0 1 14 0V47" stroke="#6b6b6b" strokeWidth="4.5" />
          <path d="M4.6 47V13a7.2 7.2 0 0 1 14.2 -1" stroke="#f2f2f2" strokeWidth="1.8" />
        </svg>
        <div ref={turnRef} className="id-turn">
          <div className="id-sides" data-flipped={flipped}>
            <div className="id-side">
              <span className="id-slot" />
              <span className="relative block min-h-0 flex-1 overflow-hidden rounded-lg bg-line">
                <Image
                  src="/id-photo.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 280px, 62vw"
                  loading="eager"
                  draggable={false}
                  className="object-cover object-top"
                />
              </span>
              <span className="mt-4 block text-[1.6em] leading-[0.95] font-bold tracking-[-0.045em]">{name}</span>
              <span className="mt-2 block text-[0.85em] leading-tight font-medium">{role}</span>
            </div>
            <div className="id-side id-back">
              <span className="id-slot" />
              <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" className="my-auto w-full">
                <path d={qr.path} fill="currentColor" />
              </svg>
              <span className="block text-[1.6em] leading-[0.95] font-bold tracking-[-0.045em]">WhatsApp me</span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
