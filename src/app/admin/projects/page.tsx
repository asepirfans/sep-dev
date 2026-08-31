import React from "react";
import Link from "next/link";
import { getAdminProjects } from "@/lib/queries/projects";
import { ProjectsTableClient } from "@/components/admin/ProjectsTableClient";
import { Plus } from "lucide-react";

export const revalidate = 0;

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1d232f]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#f0f3f6]">
            Case Studies Management
          </h1>
          <p className="text-xs font-mono text-[#8b9bb4]">
            Create, edit, reorder, toggle publication, and archive engineering projects.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Case Study</span>
        </Link>
      </div>

      <ProjectsTableClient initialProjects={projects} />
    </div>
  );
}
