import Link from "next/link";
import { ProjectsList } from "@/components/admin/ProjectsList";
import { requireAdmin } from "@/lib/auth/admin";
import { getAdminProjects } from "@/lib/queries/projects";

export const revalidate = 0;

export default async function AdminProjectsPage() {
  await requireAdmin();

  const projects = await getAdminProjects();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1>Projects</h1>
        <Link href="/admin/projects/new" className="abtn abtn-solid">
          New project
        </Link>
      </div>
      <ProjectsList initialProjects={projects} />
    </>
  );
}
