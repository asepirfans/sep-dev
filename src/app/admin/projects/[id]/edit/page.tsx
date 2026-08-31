import React from "react";
import { notFound } from "next/navigation";
import { getProjectById, getAllTechnologies } from "@/lib/queries/projects";
import { ProjectForm } from "@/components/admin/ProjectForm";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export const revalidate = 0;

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const [project, technologies] = await Promise.all([
    getProjectById(id),
    getAllTechnologies(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div>
      <ProjectForm initialData={project} technologies={technologies} isEdit />
    </div>
  );
}
