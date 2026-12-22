import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdmin } from "@/lib/auth/admin";
import { getAllTechnologies } from "@/lib/queries/projects";

export const revalidate = 0;

export default async function NewProjectPage() {
  await requireAdmin();

  return <ProjectForm technologies={await getAllTechnologies({ strict: true })} />;
}
