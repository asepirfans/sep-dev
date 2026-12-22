import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdmin } from "@/lib/auth/admin";
import { getAllTechnologies, getProjectById } from "@/lib/queries/projects";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export const revalidate = 0;

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  await requireAdmin();

  const { id } = await params;
  // Postgres rejects anything that is not a UUID
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) notFound();

  const [project, technologies] = await Promise.all([getProjectById(id), getAllTechnologies({ strict: true })]);
  if (!project) notFound();

  return <ProjectForm project={project} technologies={technologies} />;
}
