import React from "react";
import { getAllTechnologies } from "@/lib/queries/projects";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const revalidate = 0;

export default async function NewProjectPage() {
  const technologies = await getAllTechnologies();

  return (
    <div>
      <ProjectForm technologies={technologies} />
    </div>
  );
}
