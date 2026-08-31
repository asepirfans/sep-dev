import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjectBySlug, getAllPublishedProjects } from "@/lib/queries/projects";
import { MarkdownRenderer } from "@/components/site/MarkdownRenderer";
import { TechTag } from "@/components/ui/TechTag";
import { Badge } from "@/components/ui/Badge";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ProjectImageCarousel } from "@/components/site/ProjectImageCarousel";
import {
  ArrowLeft,
  Calendar,
  Cpu,
  ExternalLink,
  Layers,
  CheckCircle2,
  Workflow,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { formatImageUrl } from "@/lib/utils/image";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found — Asep Irfan Setiawan",
    };
  }

  return {
    title: `${project.title} — Asep Irfan Setiawan`,
    description: project.excerpt,
    openGraph: {
      title: `${project.title} — Asep Irfan Setiawan`,
      description: project.excerpt,
      images: project.coverImageUrl ? [{ url: project.coverImageUrl }] : [],
    },
  };
}

export async function generateStaticParams() {
  const projects = await getAllPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export const revalidate = 3600;

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="py-8 sm:py-16">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8b9bb4] hover:text-[#f59e0b] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all case studies</span>
          </Link>
        </div>

        {/* Header Information */}
        <header className="mb-8 sm:mb-10 pb-6 sm:pb-8 border-b border-[#232936]">
          <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
            <Badge variant="accent" className="font-mono text-xs font-semibold">
              {project.category}
            </Badge>
            {project.year && (
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8b9bb4] bg-[#171b24] px-2.5 py-0.5 rounded border border-[#232936]">
                <Calendar className="w-3 h-3" />
                {project.year}
              </span>
            )}
            {project.role && (
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#cbd5e1] bg-[#1a212f] px-2.5 py-0.5 rounded border border-[#2d3748]">
                <Cpu className="w-3 h-3 text-[#f59e0b]" />
                {project.role}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#f0f3f6] mb-3 leading-snug">
            {project.title}
          </h1>

          <p className="text-sm sm:text-base text-[#94a3b8] leading-relaxed mb-6 font-normal">
            {project.excerpt}
          </p>

          {/* Links and Technologies */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#1a1f2c]">
            <div className="flex flex-wrap items-center gap-1.5">
              {project.technologies?.map((tech) => (
                <TechTag key={tech.id} name={tech.name} />
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:from-[#d97706] hover:to-[#b45309] text-black font-bold text-xs font-mono shadow-lg shadow-[#f59e0b]/25 hover:shadow-[#f59e0b]/40 hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap group"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-black"></span>
                  </span>
                  <span>Open Live System</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#171b24] hover:bg-[#222837] text-xs font-mono text-[#cbd5e1] hover:text-white border border-[#2d3748] transition-colors whitespace-nowrap"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                  <span>Repository</span>
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Project Visual / Auto-Sliding Image Carousel */}
        {(() => {
          const allImages = [
            ...(project.coverImageUrl
              ? [{ url: project.coverImageUrl, caption: null, altText: `${project.title} Cover` }]
              : []),
            ...(project.media || [])
              .filter((m) => m.url && m.url !== project.coverImageUrl)
              .map((m) => ({ url: m.url, caption: m.caption || null, altText: m.altText || project.title })),
          ];

          return allImages.length > 0 ? (
            <ProjectImageCarousel images={allImages} title={project.title} />
          ) : null;
        })()}

        {/* STREAMLINED CASE STUDY SECTIONS (ENGLISH) */}
        {(() => {
          const hasOverview = Boolean(project.overview);
          const hasArch = Boolean(project.architecture);
          const hasAutomation = Boolean(
            project.automationDetails || project.engineeringDecisions || project.responsibilities
          );
          const hasOutcome = Boolean(project.outcome || project.performance);

          const totalSections = [hasOverview, hasArch, hasAutomation, hasOutcome].filter(Boolean).length;
          const isMulti = totalSections > 1;
          let step = 0;

          return (
            <div className="space-y-8 text-[#c9d1d9]">
              {/* 1. Context & Problem Statement / Overview */}
              {hasOverview && (() => {
                if (isMulti) step++;
                return (
                  <section className="bg-[#13161c] border border-[#232936] rounded-lg p-5 sm:p-7">
                    <h2 className="text-base sm:text-lg font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#f59e0b]" />
                      <span>{isMulti ? `${step}. Context & Problem Statement` : "Context & Problem Statement"}</span>
                    </h2>
                    <MarkdownRenderer content={project.overview!} />
                  </section>
                );
              })()}

              {/* 2. System Architecture & Workflow */}
              {hasArch && (() => {
                if (isMulti) step++;
                return (
                  <section className="bg-[#13161c] border border-[#232936] rounded-lg p-5 sm:p-7">
                    <h2 className="text-base sm:text-lg font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
                      <Workflow className="w-4 h-4 text-[#38bdf8]" />
                      <span>{isMulti ? `${step}. System Architecture & Workflow` : "System Architecture & Workflow"}</span>
                    </h2>
                    <MarkdownRenderer content={project.architecture!} />
                  </section>
                );
              })()}

              {/* 3. Engineering Highlights & Automation */}
              {hasAutomation && (() => {
                if (isMulti) step++;
                const content =
                  project.automationDetails || project.engineeringDecisions || project.responsibilities;
                return (
                  <section className="bg-[#13161c] border border-[#232936] rounded-lg p-5 sm:p-7">
                    <h2 className="text-base sm:text-lg font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                      <span>{isMulti ? `${step}. Technical Highlights & Automation` : "Technical Highlights & Automation"}</span>
                    </h2>
                    <MarkdownRenderer content={content!} />
                  </section>
                );
              })()}

              {/* 4. Measurable Results & Impact */}
              {hasOutcome && (() => {
                if (isMulti) step++;
                const content = project.outcome || project.performance;
                return (
                  <section className="bg-[#10171d] border border-emerald-500/30 rounded-lg p-5 sm:p-7">
                    <h2 className="text-base sm:text-lg font-bold text-emerald-400 mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{isMulti ? `${step}. Measurable Results & Impact` : "Measurable Results & Impact"}</span>
                    </h2>
                    <MarkdownRenderer content={content!} />
                  </section>
                );
              })()}

              {/* 5. Lessons Learned (If provided) */}
              {project.lessonsLearned && (
                <section className="bg-[#0f1217] border border-[#1e2533] rounded-lg p-5">
                  <h3 className="text-xs font-mono font-bold text-[#8b9bb4] mb-2 flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-[#f59e0b]" />
                    <span>Engineering Retrospective</span>
                  </h3>
                  <MarkdownRenderer content={project.lessonsLearned} />
                </section>
              )}
            </div>
          );
        })()}

        {/* Related Projects */}
        {project.related && project.related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#232936]">
            <h3 className="text-lg font-bold text-[#f0f3f6] mb-6">
              Related Case Studies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {project.related.map((rel) => (
                <ProjectCard key={rel.id} project={rel} />
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
