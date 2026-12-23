import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug, getAllPublishedProjects } from "@/lib/queries/projects";
import { MarkdownRenderer } from "@/components/site/MarkdownRenderer";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ScrollMotion } from "@/components/site/ScrollMotion";
import { ProjectImageCarousel } from "@/components/site/ProjectImageCarousel";
import { Stamp } from "@/components/site/Stamp";
import { ProjectVideo } from "@/components/site/ProjectVideo";
import { YouTubePlayer } from "@/components/site/YouTubePlayer";
import { categoryLabel, firstPoint, keepRanges, projectVideo, splitTitle, youtubeVideo } from "@/lib/utils/site";

/** Factory work gets the inspection stamp. */
const FACTORY = new Set(["AI", "PLC", "WEB_INDUSTRIAL"]);

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.excerpt,
    openGraph: {
      title: project.title,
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

  if (!project) notFound();

  const images = [
    ...(project.coverImageUrl ? [{ url: project.coverImageUrl, altText: project.title }] : []),
    ...project.media.filter((m) => m.url && m.url !== project.coverImageUrl),
  ];

  const { title, subtitle } = splitTitle(project.title);
  const film = projectVideo(project.slug);
  const recording = youtubeVideo(project.liveUrl);
  const hasVideo = Boolean(film || recording);
  const result = firstPoint(project.performance);

  const facts = [
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
    { label: "Type", value: categoryLabel(project.category) },
    { label: "Built with", value: project.technologies.map((tech) => tech.name).join(", ") },
  ].filter((fact) => fact.value);

  const sections = [
    { title: "Overview", content: project.overview },
    { title: "Outcome", content: project.outcome || project.performance },
    { title: "How it works", content: project.architecture },
    {
      title: "Details",
      content: project.automationDetails || project.engineeringDecisions || project.responsibilities,
    },
    { title: "What I learned", content: project.lessonsLearned },
  ].filter((section) => section.content);

  return (
    <article>
      <header className="bg-ink text-white">
        <div className="wrap pt-22 pb-14 sm:pb-20">
          <Link href="/projects" className="link inline-block py-2">
            All projects
          </Link>
          <h1 className="intro-rise mt-8 max-w-[18ch] text-[clamp(2.5rem,6.4vw,6.5rem)]">{title}</h1>
          {subtitle && <p className="mt-4 text-xl font-semibold sm:text-3xl">{subtitle}</p>}
          <p className="mt-6 max-w-[62ch] text-lg sm:text-xl">{keepRanges(project.excerpt)}</p>
          {result && (
            <div className="mt-10 max-w-[44ch] border-t-2 border-current pt-4">
              <p className="text-sm">Result</p>
              <p className="mt-1 text-xl font-semibold sm:text-2xl">{result}</p>
            </div>
          )}
          {(project.liveUrl || project.repositoryUrl) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {recording ? (
                <a href="#video" className="btn btn-solid">
                  Watch video
                </a>
              ) : (
                project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
                    Open live site
                  </a>
                )
              )}
              {project.repositoryUrl && (
                <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" className="btn border-current">
                  View code
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="wrap py-12 sm:py-16">
        <ScrollMotion>
          {film ? (
            <ProjectVideo {...film} title={title} />
          ) : (
            recording && <YouTubePlayer {...recording} title={title} />
          )}
          <div data-motion className={hasVideo && images.length > 0 ? "mt-6 sm:mt-10" : ""}>
            <div className="opening">
              <ProjectImageCarousel images={images} title={project.title} />
            </div>
          </div>
        </ScrollMotion>

        <div className={`grid gap-12 lg:grid-cols-12 ${hasVideo || images.length > 0 ? "mt-12 sm:mt-16" : ""}`}>
          <dl className="grid grid-cols-2 gap-6 self-start lg:sticky lg:top-24 lg:col-span-4 lg:grid-cols-1 lg:pr-8">
            {facts.map((fact) => (
              <div key={fact.label} className={fact.label === "Built with" ? "col-span-full" : ""}>
                <dt className="text-sm text-soft">{fact.label}</dt>
                <dd className="mt-0.5">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div data-stamped="" className="min-w-0 space-y-12 lg:col-span-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-5 text-3xl">{section.title}</h2>
                <MarkdownRenderer content={section.content} />
              </section>
            ))}
            {FACTORY.has(project.category) && (
              <Stamp text="Passed" note={[title, project.year].filter(Boolean).join(" · ")} />
            )}
          </div>
        </div>
      </div>

      {project.related.length > 0 && (
        <section>
          <div className="wrap pb-20">
            <h2 className="mb-10 text-4xl sm:text-6xl">Related projects</h2>
            <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {project.related.map((related) => (
                <ProjectCard key={related.id} project={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
