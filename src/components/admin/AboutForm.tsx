"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AddTechnology, technologyGroup } from "@/components/admin/AddTechnology";
import { FormSection, SaveBar, TextArea, TextField, useLeaveWarning, type Notice } from "@/components/admin/ui";
import type { Technology } from "@/db/schema";
import { updateAboutAndExperiencesAction, uploadResumeAction } from "@/lib/actions/about";
import { deleteTechnologyAction } from "@/lib/actions/technologies";
import { MAX_UPLOAD_BYTES } from "@/lib/utils/upload";

interface Experience {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  points: string[];
}

interface AboutProfile {
  bio?: string;
  philosophy?: string;
  resumeUrl?: string;
  educationSchool?: string;
  educationDetail?: string;
  educationThesis?: string;
  certifications?: string[];
}

interface AboutFormProps {
  profile: AboutProfile;
  experiences: Experience[];
  technologies: Technology[];
}

const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const REQUIRED = ["role", "company", "period"] as const;

export function AboutForm({ profile, experiences, technologies }: AboutFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const cvInput = useRef<HTMLInputElement>(null);

  const [data, setData] = useState(() => ({
    bio: profile.bio ?? "",
    philosophy: profile.philosophy ?? "",
    resumeUrl: profile.resumeUrl ?? "",
    educationSchool: profile.educationSchool || "Politeknik Manufaktur Bandung",
    educationDetail: profile.educationDetail ?? "",
    educationThesis: profile.educationThesis ?? "",
    certifications: (profile.certifications ?? []).join("\n"),
    jobs: experiences.map((job, index) => ({
      id: job.id || `exp-${index + 1}`,
      period: job.period ?? "",
      role: job.role ?? "",
      company: job.company ?? "",
      location: job.location ?? "",
      points: [job.points ?? []].flat().join("\n"),
    })),
  }));
  const [savedData, setSavedData] = useState(() => JSON.stringify(data));
  const [openJob, setOpenJob] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const [techList, setTechList] = useState(technologies);
  const [skillError, setSkillError] = useState<string | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [cvNotice, setCvNotice] = useState<Notice>(null);

  const dirty = JSON.stringify(data) !== savedData;
  useLeaveWarning(dirty);

  type Data = typeof data;
  type Job = Data["jobs"][number];

  const update = (change: Partial<Data>) => {
    setData((current) => ({ ...current, ...change }));
    setNotice(null);
  };

  const bind = (key: Exclude<keyof Data, "jobs">) => ({
    value: data[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update({ [key]: event.target.value }),
  });

  const bindJob = (job: Job, key: Exclude<keyof Job, "id">) => ({
    value: job[key],
    error:
      showErrors && (REQUIRED as readonly string[]).includes(key) && !job[key].trim() ? "Fill this in." : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      update({ jobs: data.jobs.map((other) => (other.id === job.id ? { ...other, [key]: event.target.value } : other)) }),
  });

  const moveJob = (index: number, step: number) => {
    const jobs = [...data.jobs];
    jobs.splice(index + step, 0, ...jobs.splice(index, 1));
    update({ jobs });
  };

  const addJob = () => {
    const job: Job = { id: `exp-${Date.now()}`, period: "", role: "", company: "", location: "", points: "" };
    update({ jobs: [job, ...data.jobs] });
    setOpenJob(job.id);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const incomplete = data.jobs.find((job) => REQUIRED.some((key) => !job[key].trim()));
    setShowErrors(!!incomplete);
    if (incomplete) {
      setOpenJob(incomplete.id);
      setNotice({ type: "error", text: "One job is missing something." });
      // After the job has opened
      requestAnimationFrame(() => {
        const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid]");
        first?.focus({ preventScroll: true });
        first?.scrollIntoView({ block: "center" });
      });
      return;
    }

    setSaving(true);
    const { jobs, certifications, ...profileFields } = data;
    try {
      const res = await updateAboutAndExperiencesAction({
        profile: { ...profileFields, certifications: lines(certifications) },
        experiences: jobs.map((job) => ({ ...job, points: lines(job.points) })),
      });
      if (res.success) setSavedData(JSON.stringify(data));
      setNotice(
        res.success ? { type: "success", text: "Saved" } : { type: "error", text: "Not saved. Try again in a moment." }
      );
    } catch {
      setNotice({ type: "error", text: "Not saved. Could not reach the server." });
    }
    setSaving(false);
  };

  const uploadCv = async (file?: File) => {
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setCvNotice({ type: "error", text: "That file is larger than 4 MB. Export a smaller PDF." });
      return;
    }
    setUploadingCv(true);
    setCvNotice(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await uploadResumeAction(body);
      if (!res.success || !res.url) throw new Error(res.error);
      const resumeUrl = res.url;
      // The upload is already stored, so it does not count as an unsaved change
      setData((current) => ({ ...current, resumeUrl }));
      setSavedData((saved) => JSON.stringify({ ...JSON.parse(saved), resumeUrl }));
      setCvNotice({ type: "success", text: "Your new CV is on the site." });
      router.refresh();
    } catch (cause) {
      setCvNotice({ type: "error", text: `Not uploaded. ${cause instanceof Error ? cause.message : ""}` });
    }
    setUploadingCv(false);
    if (cvInput.current) cvInput.current.value = "";
  };

  const removeSkill = async (tech: Technology) => {
    if (!window.confirm(`Delete "${tech.name}"? It also disappears from every project that uses it.`)) return;
    setSkillError(null);
    const ok = await deleteTechnologyAction(tech.id).then((res) => res.success, () => false);
    if (ok) setTechList((list) => list.filter((other) => other.id !== tech.id));
    else setSkillError(`${tech.name} was not deleted. Try again in a moment.`);
  };

  const groups = [...new Set(techList.map(technologyGroup))];

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <h1>About</h1>
      <nav aria-label="On this page" className="mt-5 mb-8 flex flex-wrap gap-x-6">
        {["Intro", "CV", "Experience", "Education", "Skills"].map((name) => (
          <a key={name} href={`#${name.toLowerCase()}`} className="link py-2">
            {name}
          </a>
        ))}
      </nav>

      <FormSection id="intro" title="Intro">
        <TextArea label="About you" hint="The opening text of the About page" {...bind("bio")} />
        <TextArea label="How I work" hint="Leave empty to keep the standard text" rows={3} {...bind("philosophy")} />
      </FormSection>

      <FormSection id="cv" title="CV" note="A new file replaces the old one on the site right away.">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <input
            ref={cvInput}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(event) => uploadCv(event.target.files?.[0])}
          />
          <button type="button" disabled={uploadingCv} onClick={() => cvInput.current?.click()} className="abtn">
            {uploadingCv ? "Uploading…" : "Upload PDF"}
          </button>
          {data.resumeUrl && (
            <a href={data.resumeUrl} target="_blank" rel="noopener noreferrer" className="link py-2">
              Open current CV
            </a>
          )}
        </div>
        <p role="status" className={`font-semibold empty:hidden ${cvNotice?.type === "error" ? "text-alert" : ""}`}>
          {cvNotice?.text}
        </p>
        <TextField label="Or use a link" {...bind("resumeUrl")} />
      </FormSection>

      <FormSection id="experience" title="Experience" note="Newest first.">
        <button type="button" onClick={addJob} className="abtn">
          Add job
        </button>
        <ol className="border-b border-line">
          {data.jobs.map((job, index) => {
            const name = job.role || "New job";
            const open = openJob === job.id;
            return (
              <li key={job.id} className="border-t border-line">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenJob(open ? null : job.id)}
                    className="group min-w-0 flex-1 cursor-pointer py-4 text-left"
                  >
                    <span className="block text-lg leading-tight font-semibold underline-offset-4 group-hover:underline">
                      {name}
                    </span>
                    <span className="text-soft">{[job.company, job.period].filter(Boolean).join(", ")}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${name} up`}
                    disabled={index === 0}
                    onClick={() => moveJob(index, -1)}
                    className="arrow"
                  >
                    <ChevronUp aria-hidden="true" className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${name} down`}
                    disabled={index === data.jobs.length - 1}
                    onClick={() => moveJob(index, 1)}
                    className="arrow"
                  >
                    <ChevronDown aria-hidden="true" className="size-5" />
                  </button>
                </div>
                {open && (
                  <div className="space-y-6 pt-2 pb-8">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <TextField label="Role" {...bindJob(job, "role")} />
                      <TextField label="Company" {...bindJob(job, "company")} />
                      <TextField label="Period" placeholder="Oct 2024 – Present" {...bindJob(job, "period")} />
                      <TextField label="Location" {...bindJob(job, "location")} />
                    </div>
                    <TextArea label="What you did" hint="One point per line" rows={5} {...bindJob(job, "points")} />
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${name}"?`)) {
                          update({ jobs: data.jobs.filter((other) => other.id !== job.id) });
                        }
                      }}
                      className="link cursor-pointer py-2 text-alert"
                    >
                      Delete this job
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </FormSection>

      <FormSection id="education" title="Education">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField label="School" {...bind("educationSchool")} />
          <TextField label="Degree and grade" {...bind("educationDetail")} />
        </div>
        <TextArea label="Thesis" hint="Leave empty to keep the standard text" rows={2} {...bind("educationThesis")} />
        <TextArea label="Certifications" hint="One per line" {...bind("certifications")} />
      </FormSection>

      <FormSection id="skills" title="Skills" note="Adding and deleting here changes the site right away.">
        <AddTechnology
          onAdded={(tech) => setTechList((list) => (list.some((t) => t.id === tech.id) ? list : [...list, tech]))}
        />
        <p role="alert" className="font-semibold text-alert empty:hidden">
          {skillError}
        </p>
        {groups.map((group) => (
          <div key={group}>
            <h3 className="mb-2 font-semibold">{group}</h3>
            <ul className="flex flex-wrap gap-2">
              {techList
                .filter((tech) => technologyGroup(tech) === group)
                .map((tech) => (
                  <li key={tech.id} className="flex items-center rounded-full border border-[#8a8a8a] pl-4">
                    {tech.name}
                    <button
                      type="button"
                      aria-label={`Delete ${tech.name}`}
                      onClick={() => removeSkill(tech)}
                      className="grid size-11 cursor-pointer place-items-center rounded-full hover:text-alert"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </FormSection>

      <SaveBar dirty={dirty} saving={saving} notice={notice}>
        {!dirty && (
          <a href="/about" target="_blank" className="link py-2">
            View page
          </a>
        )}
      </SaveBar>
    </form>
  );
}
