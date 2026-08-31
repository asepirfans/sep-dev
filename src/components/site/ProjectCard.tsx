import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Cpu, ExternalLink, Image as ImageIcon } from "lucide-react";
import { TechTag } from "@/components/ui/TechTag";
import { Badge } from "@/components/ui/Badge";
import { formatImageUrl } from "@/lib/utils/image";

interface ProjectCardProps {
  project: {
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
  };
  featuredVariant?: boolean;
}

export function ProjectCard({ project, featuredVariant = false }: ProjectCardProps) {
  const formattedCover = project.coverImageUrl ? formatImageUrl(project.coverImageUrl) : null;
  const displayCategory = project.category === "FACTORY_WEB" ? "FACTORY WEB" : project.category;

  return (
    <article className="group relative flex flex-col bg-[#13161c] border border-[#232936] rounded-xl overflow-hidden hover:border-[#384256] transition-all duration-300 hover:shadow-2xl hover:shadow-black/60">
      {/* Visual Hook: Cover Image Preview Container */}
      {formattedCover && (
        <Link
          href={`/projects/${project.slug}`}
          className="relative w-full h-48 sm:h-52 overflow-hidden bg-[#0d0f12] border-b border-[#232936] block shrink-0"
        >
          {/* Ambient blurred glow backdrop */}
          <Image
            src={formattedCover}
            alt=""
            fill
            aria-hidden="true"
            className="object-cover blur-xl opacity-30 scale-110 pointer-events-none"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority={false}
          />

          {/* Crisp Main Visual Hook Image */}
          <Image
            src={formattedCover}
            alt={project.title}
            fill
            className="relative z-10 object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority={false}
          />

          {/* Gradient Shadow Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#13161c] via-transparent to-black/30 z-20 pointer-events-none" />

          {/* Floating Badges on Image */}
          <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] font-mono uppercase tracking-wider bg-[#0d0f12]/80 backdrop-blur-md text-[#94a3b8] border-[#2d3748]">
                {displayCategory}
              </Badge>
              {project.year && (
                <span className="text-[11px] font-mono text-[#cbd5e1] bg-[#0d0f12]/80 backdrop-blur-md px-2 py-0.5 rounded border border-[#2d3748]">
                  {project.year}
                </span>
              )}
            </div>

            {project.liveUrl && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-medium backdrop-blur-md shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Live System</span>
              </span>
            )}
          </div>
        </Link>
      )}

      {/* Card Content Body */}
      <div className="p-6 flex-1 flex flex-col">
        {/* Top Badges if No Image Available */}
        {!formattedCover && (
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-[11px] font-mono uppercase tracking-wider text-[#94a3b8]">
                {project.category}
              </Badge>
              {project.year && (
                <span className="text-xs font-mono text-[#64748b]">{project.year}</span>
              )}
              {project.featured && (
                <Badge variant="accent" className="text-[10px]">
                  Featured Case Study
                </Badge>
              )}
              {project.liveUrl && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Live System</span>
                </span>
              )}
            </div>
            <Link
              href={`/projects/${project.slug}`}
              className="text-[#64748b] group-hover:text-[#f59e0b] transition-colors p-1 -mr-1 -mt-1"
              aria-label={`View ${project.title}`}
            >
              <ArrowUpRight className="w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        )}

        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-lg font-bold text-[#f0f3f6] group-hover:text-white transition-colors tracking-tight leading-snug">
            <Link href={`/projects/${project.slug}`} className="hover:underline underline-offset-2 decoration-[#f59e0b]">
              {project.title}
            </Link>
          </h3>
          {formattedCover && (
            <Link
              href={`/projects/${project.slug}`}
              className="text-[#64748b] group-hover:text-[#f59e0b] transition-colors p-1 shrink-0"
              aria-label={`View ${project.title}`}
            >
              <ArrowUpRight className="w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          )}
        </div>

        {project.role && (
          <p className="text-xs font-mono text-[#7e8eab] mb-3 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#f59e0b]/70" />
            <span>Role: {project.role}</span>
          </p>
        )}

        <p className="text-sm text-[#94a3b8] leading-relaxed mb-5 line-clamp-3">
          {project.excerpt}
        </p>

        {/* Card Footer: Tech Tags and Live Button */}
        <div className="mt-auto pt-4 border-t border-[#1d232f] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {project.technologies && project.technologies.slice(0, 4).map((tech) => (
              <TechTag key={tech.id} name={tech.name} />
            ))}
            {project.technologies && project.technologies.length > 4 && (
              <span className="text-[11px] font-mono text-[#64748b] pl-1">
                +{project.technologies.length - 4} more
              </span>
            )}
          </div>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#f59e0b] hover:text-[#fbbf24] hover:underline"
            >
              <span>Live Demo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
