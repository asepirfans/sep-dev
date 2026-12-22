"use client";

import Link from "next/link";
import { useState } from "react";
import { CoverImage } from "@/components/site/CoverImage";
import type { ProjectSummary } from "@/components/site/ProjectCard";
import { ScrollMotion } from "@/components/site/ScrollMotion";
import { categoryLabel, firstPoint, splitTitle } from "@/lib/utils/site";

interface ProjectListWithFilterProps {
  initialProjects: ProjectSummary[];
}

/** Every project is a full-screen scene whose photo opens up while scrolling. */
export function ProjectListWithFilter({ initialProjects }: ProjectListWithFilterProps) {
  const [selected, setSelected] = useState("All");

  const labels = ["All", ...new Set(initialProjects.map((p) => categoryLabel(p.category)))];
  const visible =
    selected === "All"
      ? initialProjects
      : initialProjects.filter((p) => categoryLabel(p.category) === selected);

  if (initialProjects.length === 0) {
    return <p className="wrap pb-20 text-lg">No projects published yet.</p>;
  }

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="wrap flex flex-wrap gap-2 pb-12">
        {labels.map((label) => (
          <button
            key={label}
            type="button"
            aria-pressed={selected === label}
            onClick={() => setSelected(label)}
            className={`min-h-11 cursor-pointer rounded-full border px-5 font-semibold transition-colors ${
              selected === label ? "border-white bg-white text-ink" : "border-white/40 hover:border-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ScrollMotion>
        <ul>
          {visible.map((project) => {
            const { title, subtitle } = splitTitle(project.title);
            const result = firstPoint(project.performance);
            return (
              <li key={project.id} data-motion className="scene">
                <Link href={`/projects/${project.slug}`} className="scene-frame group">
                  <span className="scene-photo">
                    <CoverImage src={project.coverImageUrl} alt="" sizes="max(100vw, 190vh)" className="scene-image object-cover" />
                  </span>
                  <span className="scene-text wrap">
                    <span className="block text-lg">
                      {[categoryLabel(project.category), project.year].filter(Boolean).join(", ")}
                    </span>
                    <h2 className="mt-3 max-w-[16ch] text-[clamp(2.5rem,6.6vw,7.5rem)] decoration-[0.05em] underline-offset-[0.12em] group-hover:underline">
                      {title}
                    </h2>
                    <span className="mt-5 flex flex-col gap-x-12 gap-y-2 text-lg leading-snug sm:flex-row sm:text-xl">
                      {subtitle && <span>{subtitle}</span>}
                      {result && <span className="max-w-[40ch] font-semibold">{result}</span>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </ScrollMotion>
    </div>
  );
}
