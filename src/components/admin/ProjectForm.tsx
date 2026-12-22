"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AddTechnology, technologyGroup } from "@/components/admin/AddTechnology";
import { PhotoPicker } from "@/components/admin/PhotoPicker";
import {
  FormSection, SaveBar, SelectField, Switch, TextArea, TextField, useLeaveWarning, type Notice,
} from "@/components/admin/ui";
import type { Technology } from "@/db/schema";
import { createProjectAction, updateProjectAction } from "@/lib/actions/projects";
import type { getProjectById } from "@/lib/queries/projects";
import { CATEGORY_LABELS, categoryLabel } from "@/lib/utils/site";
import type { ProjectFormData } from "@/lib/validations/project";

type SavedProject = NonNullable<Awaited<ReturnType<typeof getProjectById>>>;

interface ProjectFormProps {
  project?: SavedProject;
  technologies: Technology[];
}

/** FACTORY_WEB is an older spelling that shows as "Web" too. */
const CATEGORIES = Object.keys(CATEGORY_LABELS).filter((key) => key !== "FACTORY_WEB");

function toSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function initialData(project?: SavedProject): ProjectFormData {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    excerpt: project?.excerpt ?? "",
    overview: project?.overview ?? "",
    problem: project?.problem ?? "",
    goals: project?.goals ?? "",
    responsibilities: project?.responsibilities ?? "",
    architecture: project?.architecture ?? "",
    engineeringDecisions: project?.engineeringDecisions ?? "",
    challenges: project?.challenges ?? "",
    solution: project?.solution ?? "",
    automationDetails: project?.automationDetails ?? "",
    performance: project?.performance ?? "",
    outcome: project?.outcome ?? "",
    lessonsLearned: project?.lessonsLearned ?? "",
    category: project?.category ?? "AI",
    role: project?.role ?? "Automation & Software Engineer",
    year: project ? project.year : new Date().getFullYear(),
    status: project?.status ?? "draft",
    featured: project?.featured ?? false,
    displayOrder: project?.displayOrder ?? 0,
    coverImageUrl: project?.coverImageUrl ?? "",
    liveUrl: project?.liveUrl ?? "",
    repositoryUrl: project?.repositoryUrl ?? "",
    technologyIds: project?.technologies.map((t) => t.id) ?? [],
    // Cover first, then the rest; split again when saving
    galleryImages: [
      ...new Set([project?.coverImageUrl, ...(project?.media.map((m) => m.url) ?? [])].filter((url) => !!url)),
    ] as string[],
  };
}

export function ProjectForm({ project, technologies }: ProjectFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [data, setData] = useState(() => initialData(project));
  const [savedData, setSavedData] = useState(() => JSON.stringify(data));
  const [techList, setTechList] = useState(technologies);
  const [slugTouched, setSlugTouched] = useState(!!project);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dirty = JSON.stringify(data) !== savedData;
  useLeaveWarning(dirty);

  const update = (change: Partial<ProjectFormData>) => {
    setData((current) => ({ ...current, ...change }));
    setNotice(null);
  };

  const bind = (key: keyof ProjectFormData) => ({
    name: key,
    value: (data[key] ?? "") as string | number,
    error: errors[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      update({ [key]: event.target.value }),
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const payload: ProjectFormData = {
      ...data,
      year: Number(data.year) || null,
      coverImageUrl: data.galleryImages[0] ?? "",
      galleryImages: data.galleryImages.slice(1),
    };
    try {
      const res = project ? await updateProjectAction(project.id, payload) : await createProjectAction(payload);
      if (res.success && res.project) {
        setSavedData(JSON.stringify(data));
        setNotice({ type: "success", text: "Saved" });
        if (project) router.refresh();
        else router.replace(`/admin/projects/${res.project.id}/edit`);
      } else {
        setErrors(res.fieldErrors ?? {});
        setNotice({ type: "error", text: res.error ?? "Not saved. Try again in a moment." });
        // After the messages are on the page
        requestAnimationFrame(() => {
          const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid]");
          first?.focus({ preventScroll: true });
          first?.scrollIntoView({ block: "center" });
        });
      }
    } catch {
      setNotice({ type: "error", text: "Not saved. Could not reach the server." });
    }
    setSaving(false);
  };

  const groups = [...new Set(techList.map(technologyGroup))];

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <Link href="/admin/projects" className="link inline-block py-2">
        All projects
      </Link>
      <h1 className="mt-3 mb-10">{project ? project.title : "New project"}</h1>

      <FormSection title="Basics">
        <TextField
          label="Title"
          hint="“Name: explanation” shows the name large and the rest smaller"
          {...bind("title")}
          onChange={(event) => {
            const title = event.target.value;
            update(slugTouched ? { title } : { title, slug: toSlug(title) });
          }}
        />
        <TextField
          label="Page address"
          hint={
            project?.status === "published"
              ? "Changing this breaks links you already shared"
              : `Opens at /projects/${data.slug || "…"}`
          }
          {...bind("slug")}
          onChange={(event) => {
            setSlugTouched(true);
            update({ slug: event.target.value });
          }}
        />
        <TextArea label="Summary" hint="One or two sentences under the title" rows={2} {...bind("excerpt")} />
        <TextArea
          label="Result"
          hint="The first line shows on the project card, for example “Defect escapes down to 0–1”"
          rows={2}
          {...bind("performance")}
        />
        <div className="grid gap-6 sm:grid-cols-[1fr_1.4fr_7rem]">
          <SelectField label="Type" {...bind("category")}>
            {[...new Set([...CATEGORIES, data.category])].map((category) => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </SelectField>
          <TextField label="Your role" {...bind("role")} />
          <TextField label="Year" inputMode="numeric" {...bind("year")} />
        </div>
      </FormSection>

      <FormSection title="Photos" note="The cover shows on the home page and the project list.">
        <PhotoPicker
          photos={data.galleryImages}
          onChange={(change) => {
            setData((current) => ({ ...current, galleryImages: change(current.galleryImages) }));
            setNotice(null);
          }}
        />
      </FormSection>

      <FormSection
        title="Story"
        note="Start a line with - for a list, and put **stars** around bold text. Empty parts are left off the page."
      >
        <TextArea label="Overview" rows={5} {...bind("overview")} />
        <TextArea label="Outcome" {...bind("outcome")} />
        <TextArea label="How it works" rows={5} {...bind("architecture")} />
        <TextArea
          label="Details"
          rows={5}
          {...bind("automationDetails")}
          value={data.automationDetails || data.engineeringDecisions || ""}
          // The page falls back to engineeringDecisions, so both hold the same text
          onChange={(event) =>
            update({ automationDetails: event.target.value, engineeringDecisions: event.target.value })
          }
        />
        <TextArea label="What I learned" {...bind("lessonsLearned")} />
      </FormSection>

      <FormSection title="Built with" note="Tap a skill to add or remove it.">
        {groups.map((group) => (
          <fieldset key={group}>
            <legend className="mb-2 font-semibold">{group}</legend>
            <div className="flex flex-wrap gap-2">
              {techList
                .filter((tech) => technologyGroup(tech) === group)
                .map((tech) => {
                  const selected = data.technologyIds.includes(tech.id);
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        update({
                          technologyIds: selected
                            ? data.technologyIds.filter((id) => id !== tech.id)
                            : [...data.technologyIds, tech.id],
                        })
                      }
                      className={`min-h-11 cursor-pointer rounded-full border px-4 ${
                        selected ? "border-ink bg-ink text-white" : "border-[#8a8a8a] hover:border-ink"
                      }`}
                    >
                      {tech.name}
                    </button>
                  );
                })}
            </div>
          </fieldset>
        ))}
        <AddTechnology
          onAdded={(tech) => {
            setTechList((list) => (list.some((t) => t.id === tech.id) ? list : [...list, tech]));
            setData((current) => ({
              ...current,
              technologyIds: [...new Set([...current.technologyIds, tech.id])],
            }));
            setNotice(null);
          }}
        />
      </FormSection>

      <FormSection title="Links" note="Optional.">
        <TextField label="Live site" type="url" placeholder="https://…" {...bind("liveUrl")} />
        <TextField label="Code" type="url" placeholder="https://github.com/…" {...bind("repositoryUrl")} />
      </FormSection>

      <FormSection title="Visibility">
        <div className="flex flex-wrap gap-x-10">
          <Switch
            label="On site"
            checked={data.status === "published"}
            onChange={(on) => update({ status: on ? "published" : "draft" })}
          />
          <Switch label="Home page" checked={data.featured} onChange={(featured) => update({ featured })} />
        </div>
        {data.featured && data.status !== "published" && (
          <p className="text-soft">It appears on the home page once “On site” is on too.</p>
        )}
      </FormSection>

      <SaveBar dirty={dirty} saving={saving} notice={notice}>
        {project?.status === "published" && !dirty && (
          <a href={`/projects/${project.slug}`} target="_blank" className="link py-2">
            View page
          </a>
        )}
      </SaveBar>
    </form>
  );
}
