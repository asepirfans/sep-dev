import Link from "next/link";
import { CvCheck } from "@/components/admin/CvCheck";
import { requireAdmin } from "@/lib/auth/admin";
import { getAdminProjects, getSiteProfile } from "@/lib/queries/projects";
import { splitTitle } from "@/lib/utils/site";

export const revalidate = 0;

type AdminProject = Awaited<ReturnType<typeof getAdminProjects>>[number];

function missingParts(project: AdminProject): string[] {
  return [
    !project.coverImageUrl && "no photo",
    project.coverImageUrl?.includes("unsplash.com") && "stock photo",
    !project.performance?.trim() && "no result line",
  ].filter((part) => part !== false && part !== undefined);
}

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [projects, profile] = await Promise.all([getAdminProjects(), getSiteProfile({ strict: true })]);

  const published = projects.filter((p) => p.status === "published");
  const counts = [
    { label: "On the site", value: published.length },
    { label: "Not on the site", value: projects.length - published.length },
    { label: "On the home page", value: published.filter((p) => p.featured).length },
  ];
  const todos = projects
    .map((project) => ({ project, parts: missingParts(project) }))
    .filter(({ parts }) => parts.length > 0);
  const recent = [...projects].sort((a, b) => +b.updatedAt - +a.updatedAt).slice(0, 5);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1>Overview</h1>
        <Link href="/admin/projects/new" className="abtn abtn-solid">
          New project
        </Link>
      </div>

      <dl className="mt-10 grid grid-cols-3 gap-4 sm:gap-8">
        {counts.map((count) => (
          <div key={count.label} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-3">
            <dt className="leading-tight">{count.label}</dt>
            <dd className="text-5xl font-bold tracking-tight sm:text-7xl">{count.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-x-12 gap-y-14 lg:grid-cols-2">
        <section>
          <h2 className="mb-4">To finish</h2>
          <ul className="border-b border-line">
            <CvCheck resumeUrl={profile.resumeUrl} />
            {todos.map(({ project, parts }) => (
              <li key={project.id} className="border-t border-line">
                <Link href={`/admin/projects/${project.id}/edit`} className="todo group">
                  <span className="font-semibold group-hover:underline">{splitTitle(project.title).title}</span>
                  <span className="text-soft first-letter:uppercase">{parts.join(", ")}</span>
                </Link>
              </li>
            ))}
            {todos.length === 0 && (
              <li className="border-t border-line py-3 text-soft">Every project has a photo and a result.</li>
            )}
          </ul>
        </section>

        <section>
          <h2 className="mb-4">Last edited</h2>
          <ul className="border-b border-line">
            {recent.map((project) => (
              <li key={project.id} className="border-t border-line">
                <Link href={`/admin/projects/${project.id}/edit`} className="todo group">
                  <span className="font-semibold group-hover:underline">{splitTitle(project.title).title}</span>
                  <span className="text-soft">
                    {project.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </Link>
              </li>
            ))}
            {recent.length === 0 && <li className="border-t border-line py-3 text-soft">No projects yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
