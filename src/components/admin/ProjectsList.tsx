"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Switch } from "@/components/admin/ui";
import { CoverImage } from "@/components/site/CoverImage";
import type { Project } from "@/db/schema";
import {
  deleteProjectAction,
  reorderProjectsAction,
  toggleFeaturedAction,
  togglePublishAction,
} from "@/lib/actions/projects";
import { categoryLabel, splitTitle } from "@/lib/utils/site";

export function ProjectsList({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const visible = projects.filter((p) =>
    `${p.title} ${categoryLabel(p.category)} ${p.year ?? ""}`.toLowerCase().includes(query)
  );

  /** Shows the change at once and takes it back if the server refuses. */
  const run = async (next: Project[], action: () => Promise<{ success: boolean }>) => {
    const before = projects;
    setProjects(next);
    setBusy(true);
    setError(null);
    const ok = await action().then((res) => res.success, () => false);
    if (ok) {
      router.refresh();
    } else {
      setProjects(before);
      setError("That change was not saved. Try again in a moment.");
    }
    setBusy(false);
  };

  const patch = (id: string, change: Partial<Project>) =>
    projects.map((p) => (p.id === id ? { ...p, ...change } : p));

  const move = (index: number, step: number) => {
    const next = [...projects];
    next.splice(index + step, 0, ...next.splice(index, 1));
    run(next, () => reorderProjectsAction(next.map((p) => p.id)));
  };

  const remove = (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    run(projects.filter((p) => p.id !== project.id), () => deleteProjectAction(project.id));
  };

  if (projects.length === 0) {
    return <p className="mt-10 text-lg">No projects yet. Add your first one.</p>;
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="text-soft">The site uses this order. Move a project with the arrows.</p>
        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="field sm:max-w-64"
        />
      </div>

      <p role="alert" className="mt-4 font-semibold text-alert empty:hidden">
        {error}
      </p>

      <ol className="mt-6 border-b border-line">
        {visible.map((project) => {
          const index = projects.indexOf(project);
          const { title, subtitle } = splitTitle(project.title);
          const onSite = project.status === "published";
          return (
            <li
              key={project.id}
              className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t border-line py-4 lg:grid-cols-[auto_1fr_auto]"
            >
              <div className="flex items-center gap-2 sm:gap-4">
                {!query && (
                  <div className="flex flex-col">
                    <button
                      type="button"
                      aria-label={`Move ${title} up`}
                      disabled={busy || index === 0}
                      onClick={() => move(index, -1)}
                      className="arrow"
                    >
                      <ChevronUp aria-hidden="true" className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${title} down`}
                      disabled={busy || index === projects.length - 1}
                      onClick={() => move(index, 1)}
                      className="arrow"
                    >
                      <ChevronDown aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                )}
                <div className="relative h-16 w-20 overflow-hidden rounded-lg bg-line sm:w-24">
                  <CoverImage src={project.coverImageUrl} alt="" sizes="96px" className="object-cover" />
                </div>
              </div>

              <div className="min-w-0">
                <Link
                  href={`/admin/projects/${project.id}/edit`}
                  className="text-lg leading-tight font-semibold underline-offset-4 hover:underline"
                >
                  {title}
                </Link>
                {subtitle && <p className="truncate text-soft max-sm:hidden">{subtitle}</p>}
                <p className="text-sm text-soft">
                  {[categoryLabel(project.category), project.year].filter(Boolean).join(", ")}
                </p>
              </div>

              <div className="col-span-full flex flex-wrap items-center gap-x-6 lg:col-span-1">
                <Switch
                  label="On site"
                  name={title}
                  checked={onSite}
                  disabled={busy}
                  onChange={() =>
                    run(patch(project.id, { status: onSite ? "draft" : "published" }), () =>
                      togglePublishAction(project.id, project.status)
                    )
                  }
                />
                <Switch
                  label="Home page"
                  name={title}
                  checked={project.featured}
                  disabled={busy}
                  onChange={(featured) =>
                    run(patch(project.id, { featured }), () => toggleFeaturedAction(project.id, project.featured))
                  }
                />
                <div className="flex gap-x-5 max-sm:w-full max-sm:justify-between">
                  <Link href={`/admin/projects/${project.id}/edit`} aria-label={`Edit ${title}`} className="link py-2.5">
                    Edit
                  </Link>
                  {onSite ? (
                    <a href={`/projects/${project.slug}`} target="_blank" aria-label={`View ${title}`} className="link py-2.5">
                      View
                    </a>
                  ) : (
                    // Keeps the columns lined up
                    <span className="invisible py-2.5">View</span>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Delete ${title}`}
                    onClick={() => remove(project)}
                    className="link cursor-pointer py-2.5 text-alert"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {visible.length === 0 && <li className="border-t border-line py-6">Nothing matches “{search}”.</li>}
      </ol>
    </>
  );
}
