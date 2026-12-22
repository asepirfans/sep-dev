"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CoverImage } from "@/components/site/CoverImage";
import type { ProjectSummary } from "@/components/site/ProjectCard";
import { categoryLabel, firstPoint, splitTitle } from "@/lib/utils/site";
import { useNear } from "@/lib/utils/use-near";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Phones and small screens. The heading stays put while project cards slide up
 * and stack on top of each other; every movement follows the scroll position.
 */
export function ProjectDeck({ projects }: { projects: ProjectSummary[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // Fetch every photo early, so none is still blank when its card arrives
  const near = useNear(rootRef);

  /** Where each card sits in the list, and where it comes to rest on screen. */
  const measure = () => {
    const [first, second] = listRef.current!.children as unknown as HTMLElement[];
    return {
      rest: parseFloat(getComputedStyle(first).top) || 0,
      distance: second ? second.offsetHeight + parseFloat(getComputedStyle(listRef.current!).rowGap) : 1,
    };
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current!;
    const list = listRef.current!;
    const cards = [...list.querySelectorAll<HTMLElement>("[data-card]")];
    const bars = [...root.querySelectorAll<HTMLElement>("[data-bar]")];
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!list.offsetHeight) return; // hidden on large screens
      const stacked = getComputedStyle(cards[0]).position === "sticky";
      const { rest, distance } = measure();
      const listTop = list.getBoundingClientRect().top;
      // 0 = just below the screen, 1 = resting in place
      const entered = cards.map((_, index) =>
        stacked ? clamp(1 - (listTop + index * distance - rest) / (window.innerHeight - rest)) : 1
      );
      cards.forEach((card, index) => {
        const covered = stacked ? (entered[index + 1] ?? 0) : 0;
        card.style.setProperty("--enter", entered[index].toFixed(4));
        card.style.setProperty("--covered", covered.toFixed(4));
        card.dataset.current = String(entered[index] > 0.9 && covered < 0.45);
        bars[index].style.transform = `scaleX(${entered[index]})`;
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  /** Keyboard users: bring the focused card to the top of the stack. */
  const showCard = (index: number) => {
    const { rest, distance } = measure();
    const top = listRef.current!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + index * distance - rest + 1 });
  };

  return (
    <div ref={rootRef} className="wrap pt-6">
      <div className="deck-heading z-10 bg-ink pt-5 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-5xl">Projects</h2>
          <Link href="/projects" className="link font-semibold">
            All projects
          </Link>
        </div>
        <div aria-hidden="true" className="mt-4 flex gap-1.5 motion-reduce:hidden">
          {projects.map((project) => (
            <span key={project.id} className="h-0.5 flex-1 bg-white/25">
              <span data-bar className="block h-full origin-left bg-white" />
            </span>
          ))}
        </div>
      </div>

      <ul ref={listRef} className="deck">
        {projects.map((project, index) => {
          const { title, subtitle } = splitTitle(project.title);
          const result = firstPoint(project.performance);
          return (
            <li key={project.id} data-card className="deck-item">
              <article className="deck-card relative flex h-full flex-col overflow-hidden rounded-2xl bg-white text-ink">
                <div className="deck-photo relative min-h-0 bg-mist flex-1 overflow-hidden">
                  {near && (
                    <CoverImage src={project.coverImageUrl} alt="" sizes="max(100vw, 110vh)" className="deck-image object-cover" eager />
                  )}
                </div>
                <div className="p-5">
                  <p className="flex justify-between gap-4 text-soft">
                    <span>{categoryLabel(project.category)}</span>
                    <span>{project.year}</span>
                  </p>
                  <h3 className="mt-1.5 text-[1.75rem] tracking-[-0.035em]">
                    {/* The link covers the whole card */}
                    <Link
                      href={`/projects/${project.slug}`}
                      className="after:absolute after:inset-0"
                      onFocus={(event) => {
                        if (event.currentTarget.matches(":focus-visible")) showCard(index);
                      }}
                    >
                      {title}
                    </Link>
                  </h3>
                  {subtitle && <p className="mt-1">{subtitle}</p>}
                  {result && <p className="mt-3 leading-snug font-semibold">{result}</p>}
                </div>
              </article>
            </li>
          );
        })}
        {/* Holds the last card in place for a moment */}
        <li aria-hidden="true" className="deck-end" />
      </ul>
    </div>
  );
}
