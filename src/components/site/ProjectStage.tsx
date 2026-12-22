"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CoverImage } from "@/components/site/CoverImage";
import type { ProjectSummary } from "@/components/site/ProjectCard";
import { categoryLabel, firstPoint, splitTitle } from "@/lib/utils/site";
import { useNear } from "@/lib/utils/use-near";

const HOLD = 0.3; // share of each step during which the project rests

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/**
 * Large screens. The section stays on screen while scrolling turns a drum of
 * project titles and throws project cards onto a growing stack.
 */
export function ProjectStage({ projects }: { projects: ProjectSummary[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const near = useNear(trackRef);
  const last = projects.length - 1;

  useEffect(() => {
    const track = trackRef.current!;
    const select = (name: string) => [...track.querySelectorAll<HTMLElement>(`[data-${name}]`)];
    const titles = select("title");
    const cards = select("card");
    const bars = select("bar");
    const deck = select("deck")[0];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // -1 = nothing on the stack yet, 0 = first project resting, 1 = second...
    let position = -1;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let frame = 0;
    let previous = 0;

    const target = () => {
      const top = track.getBoundingClientRect().top;
      if (top > 0) return -clamp(top / (window.innerHeight * 0.8));
      const distance = track.offsetHeight - window.innerHeight;
      const raw = clamp(-top / distance) * (last + HOLD);
      const step = Math.min(last, Math.floor(raw));
      return Math.min(last, step + smooth(clamp((raw - step - HOLD) / (1 - HOLD))));
    };

    const render = () => {
      titles.forEach((title, index) => {
        const offset = index - Math.max(0, position);
        title.style.setProperty("--offset", offset.toFixed(4));
        title.style.opacity = String(clamp(1 - Math.abs(offset) * 0.72));
      });
      cards.forEach((card, index) => {
        const enter = clamp(position - index + 1);
        const depth = Math.max(0, position - index);
        card.style.setProperty("--enter", enter.toFixed(4));
        card.style.setProperty("--depth", depth.toFixed(4));
        card.style.visibility = enter === 0 || depth > 3.5 ? "hidden" : "visible";
        card.dataset.current = String(enter > 0.85 && depth < 0.4);
        bars[index].style.transform = `scaleX(${enter})`;
      });
      deck.style.setProperty("--tilt-x", `${(-pointer.y * 4).toFixed(3)}deg`);
      deck.style.setProperty("--tilt-y", `${(pointer.x * 6).toFixed(3)}deg`);
    };

    const tick = (now: number) => {
      const elapsed = Math.min(50, now - previous);
      previous = now;
      const goal = reduced ? Math.round(target()) : target();
      // Glide towards the scroll position, at the same speed on any display
      const ease = reduced ? 1 : 1 - Math.exp(-elapsed / 50);
      position += (goal - position) * ease;
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;
      const settled =
        Math.abs(goal - position) < 0.0005 &&
        Math.abs(pointer.targetX - pointer.x) + Math.abs(pointer.targetY - pointer.y) < 0.002;
      if (settled) position = goal;
      render();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame || !track.offsetHeight) return; // hidden on small screens
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced) return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
      wake();
    };

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    track.addEventListener("pointermove", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      track.removeEventListener("pointermove", onPointer);
    };
  }, [last]);

  /** Keyboard users: turn the drum to the focused project. */
  const showStep = (index: number) => {
    const track = trackRef.current!;
    const distance = track.offsetHeight - window.innerHeight;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (distance * (index + HOLD / 2)) / (last + HOLD) });
  };

  return (
    <div ref={trackRef} style={{ height: `${130 + last * 95}svh` }}>
      <div className="wrap sticky top-0 grid h-svh grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[4vw] overflow-clip pt-24 pb-10">
        <div className="flex min-h-0 flex-col">
          <h2 className="text-[clamp(3rem,5vw,5.5rem)]">Projects</h2>
          <div aria-hidden="true" className="mt-5 flex gap-1.5">
            {projects.map((project) => (
              <span key={project.id} className="h-0.5 flex-1 bg-white/25">
                <span data-bar className="block h-full origin-left bg-white" />
              </span>
            ))}
          </div>

          <ul className="drum relative min-h-0 flex-1">
            {projects.map((project, index) => (
              <li key={project.id} data-title className="drum-item">
                <h3 className="text-[clamp(2.25rem,3.7vw,4.25rem)] leading-[0.98] tracking-[-0.045em]">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="decoration-[3px] underline-offset-[6px] hover:underline"
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) showStep(index);
                    }}
                  >
                    {splitTitle(project.title).title}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>

          <Link href="/projects" className="link self-start text-lg font-semibold">
            All projects
          </Link>
        </div>

        <div className="stage-scene min-h-0 pt-12">
          <div data-deck className="stage-deck relative h-full">
            {projects.map((project, index) => {
              const { subtitle } = splitTitle(project.title);
              const result = firstPoint(project.performance);
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.slug}`}
                  tabIndex={-1}
                  data-card
                  style={{ "--side": index % 2 ? -1 : 1 } as React.CSSProperties}
                  className="stage-card absolute inset-0 flex flex-col overflow-hidden rounded-2xl bg-white text-ink"
                >
                  <span className="stage-photo relative block min-h-0 flex-1 overflow-hidden bg-mist">
                    {near && (
                      <CoverImage src={project.coverImageUrl} alt="" sizes="max(60vw, 120vh)" className="stage-image object-cover" eager />
                    )}
                  </span>
                  <span className="flex items-start justify-between gap-8 px-6 py-5">
                    <span>
                      {result && <span className="block text-lg leading-snug font-semibold">{result}</span>}
                      {subtitle && <span className="mt-1 block text-soft">{subtitle}</span>}
                    </span>
                    <span className="shrink-0 text-right text-soft">
                      {categoryLabel(project.category)}
                      <br />
                      {project.year}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
