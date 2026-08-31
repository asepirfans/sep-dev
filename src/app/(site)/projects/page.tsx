import React from "react";
import type { Metadata } from "next";
import { getAllPublishedProjects } from "@/lib/queries/projects";
import { ProjectListWithFilter } from "@/components/site/ProjectListWithFilter";

export const metadata: Metadata = {
  title: "Projects & Engineering Case Studies — Asep Irfan Setiawan",
  description:
    "Explore technical case studies and engineering projects spanning industrial automation, PLC programming, computer vision inspection, and scalable backend systems.",
};

export const revalidate = 3600;

export default async function ProjectsPage() {
  const projects = await getAllPublishedProjects();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-3xl mb-10">
        <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block mb-1">
          Portfolio Archive
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#f0f3f6] mb-3">
          Engineering Case Studies
        </h1>
        <p className="text-base text-[#8b9bb4] leading-relaxed">
          Detailed engineering writeups covering problem definitions, system architecture, trade-off decisions, automation pipelines, and measurable outcomes.
        </p>
      </div>

      <ProjectListWithFilter initialProjects={projects} />
    </div>
  );
}
