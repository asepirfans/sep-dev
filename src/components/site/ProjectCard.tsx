import Link from "next/link";
import { CoverImage } from "@/components/site/CoverImage";
import { categoryLabel, firstPoint, splitTitle } from "@/lib/utils/site";

export interface ProjectSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  year?: number | null;
  coverImageUrl?: string | null;
  performance?: string | null;
}

interface ProjectCardProps {
  project: ProjectSummary;
  /** Load the photo right away, for cards visible on arrival. */
  eager?: boolean;
}

export function ProjectCard({ project, eager }: ProjectCardProps) {
  const { title, subtitle } = splitTitle(project.title);
  const result = firstPoint(project.performance);

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-neutral-500/25">
        <CoverImage
          src={project.coverImageUrl}
          alt=""
          sizes="(max-width: 768px) 110vw, 800px"
          className="photo object-cover"
          eager={eager}
        />
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <p>{categoryLabel(project.category)}</p>
        {project.year && <p>{project.year}</p>}
      </div>
      <h3 className="mt-2 text-3xl tracking-[-0.035em]">
        {/* The link covers the whole card */}
        <Link
          href={`/projects/${project.slug}`}
          className="decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
        >
          {title}
        </Link>
      </h3>
      {subtitle && <p className="mt-1.5">{subtitle}</p>}
      {result && <p className="mt-5 max-w-[34ch] border-t border-current pt-4 font-semibold">{result}</p>}
    </article>
  );
}
