"use client";

import React, { useState } from "react";
import { ProjectCard } from "@/components/site/ProjectCard";

interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  role?: string | null;
  year?: number | null;
  featured?: boolean;
  coverImageUrl?: string | null;
  technologies?: { id: string; name: string; slug: string }[];
}

interface ProjectListWithFilterProps {
  initialProjects: ProjectItem[];
}

export const PROJECT_CATEGORIES = ["All", "IOT", "PLC", "WEB", "AI"] as const;

export function ProjectListWithFilter({ initialProjects }: ProjectListWithFilterProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredProjects =
    selectedCategory === "All"
      ? initialProjects
      : initialProjects.filter(
        (p) => p.category.toUpperCase() === selectedCategory.toUpperCase()
      );

  return (
    <div>
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-[#232936]">
        {PROJECT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors ${selectedCategory === cat
                ? "bg-[#f59e0b] text-black shadow-sm"
                : "bg-[#171b24] text-[#8b9bb4] hover:text-[#f0f3f6] hover:bg-[#202634] border border-[#232936]"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div className="p-12 text-center bg-[#13161c] border border-[#232936] rounded-lg text-[#8b9bb4]">
          <p className="text-sm font-mono">No projects found in "{selectedCategory}" category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
