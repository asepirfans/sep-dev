"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ChevronRight, Cpu, Globe, ArrowRight, Layers } from "lucide-react";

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
  liveUrl?: string | null;
  repositoryUrl?: string | null;
  technologies?: { id: string; name: string; slug: string }[];
}

interface FeaturedProjectsSectionProps {
  projects: ProjectItem[];
}

type CollectionTab = "industrial" | "personal";

export function FeaturedProjectsSection({ projects }: FeaturedProjectsSectionProps) {
  // Default to Industrial tab
  const [activeTab, setActiveTab] = useState<CollectionTab>("industrial");

  // Helper to distinguish Industrial vs Personal projects (including Factory Web vs Personal Web)
  const isIndustrial = (p: ProjectItem) => {
    const cat = (p.category || "").toUpperCase();
    const title = (p.title || "").toLowerCase();

    // Explicit industrial categories
    if (
      cat === "PLC" ||
      cat === "AI" ||
      cat === "IOT" ||
      cat === "FACTORY_WEB" ||
      cat === "INDUSTRIAL_WEB" ||
      cat === "AUTOMATION"
    ) {
      return true;
    }

    // If category is WEB, check if it is a Factory / Enterprise web system
    if (cat === "WEB") {
      const isFactoryWeb =
        title.includes("overtime") ||
        title.includes("factory") ||
        title.includes("qc") ||
        title.includes("samjin") ||
        title.includes("incoming") ||
        title.includes("production") ||
        title.includes("inspection") ||
        title.includes("telemetry") ||
        title.includes("industrial");
      return isFactoryWeb;
    }

    return true;
  };

  const isPersonal = (p: ProjectItem) => !isIndustrial(p);

  const industrialProjects = projects.filter(isIndustrial);
  const personalProjects = projects.filter(isPersonal);

  const displayedProjects =
    activeTab === "industrial" ? industrialProjects : personalProjects;

  return (
    <section id="selected-projects" className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#232936]">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block mb-1">
            Engineered Systems & Portfolio
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f0f3f6]">
            Selected Case Studies
          </h2>
        </div>

        {/* 2 Focused Collection Filter Tabs */}
        <div className="flex items-center gap-2 bg-[#0d0f12] p-1.5 rounded-xl border border-[#232936]">
          <button
            type="button"
            onClick={() => setActiveTab("industrial")}
            className={`px-4 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "industrial"
                ? "bg-[#f59e0b] text-black font-bold shadow-md shadow-[#f59e0b]/25 scale-[1.02]"
                : "text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24]"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Industrial & Automation ({industrialProjects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`px-4 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "personal"
                ? "bg-[#10b981] text-black font-bold shadow-md shadow-[#10b981]/25 scale-[1.02]"
                : "text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24]"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Personal & Web Apps ({personalProjects.length})</span>
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
        {displayedProjects.length === 0 ? (
          <div className="col-span-full py-12 text-center text-sm font-mono text-[#64748b] bg-[#13161c] border border-[#232936] rounded-xl">
            No featured projects starred in this collection yet. Star projects in admin to display them here!
          </div>
        ) : (
          displayedProjects.map((project) => (
            <ProjectCard key={project.id} project={project} featuredVariant />
          ))
        )}
      </div>

      {/* HIGH-VISIBILITY PROMINENT BOTTOM EXPLORE ARCHIVE BANNER */}
      <div className="mt-12 p-5 sm:p-6 rounded-xl bg-gradient-to-r from-[#13161c] via-[#171b24] to-[#13161c] border border-[#232936] hover:border-[#f59e0b]/40 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5 text-left">
          <div className="w-10 h-10 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/30 flex items-center justify-center text-[#f59e0b] shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-[#f0f3f6]">
              Looking for more case studies and digital systems?
            </h4>
            <p className="text-xs font-mono text-[#8b9bb4]">
              Browse the complete repository of PLC automation, Vision AI, IoT, and factory software.
            </p>
          </div>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#f59e0b] hover:bg-[#d97706] text-black font-bold text-xs font-mono transition-all shadow-md shadow-[#f59e0b]/20 hover:scale-105 active:scale-95 shrink-0"
        >
          <span>Explore All Projects Archive</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
