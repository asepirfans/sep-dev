import Link from "next/link";
import { getFeaturedProjects, getSiteExperiences, getSiteProfile } from "@/lib/queries/projects";
import { HeroDots } from "@/components/site/HeroDots";
import { ProjectDeck } from "@/components/site/ProjectDeck";
import { ProjectStage } from "@/components/site/ProjectStage";

export const revalidate = 3600;

/** Spelled out in dots when the visitor holds still, in this order. */
const HERO_PHRASES = [
  "You stopped.\nMachines don’t.",
  "Still doing it\nby hand?",
  "Bring the idea.\nI’ll wire it up.",
];

export default async function HomePage() {
  const [projects, profile, experiences] = await Promise.all([
    getFeaturedProjects(),
    getSiteProfile(),
    getSiteExperiences(),
  ]);

  return (
    <>
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-white">
        <HeroDots phrases={HERO_PHRASES} />
        <div className="wrap pointer-events-none relative pt-[34svh] pb-10 sm:pb-14">
          <h1 className="intro-rise text-[clamp(3.5rem,10.2vw,11rem)] leading-[0.86] tracking-[-0.06em] sm:whitespace-nowrap">
            {profile.name}
          </h1>
          <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[44ch] text-lg leading-snug sm:text-xl">
              I build systems that run, check and measure factory lines.
            </p>
            <Link href="/contact" className="btn btn-solid pointer-events-auto shrink-0 text-base">
              Contact me
            </Link>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="bg-ink text-white">
          <div className="on-large">
            <ProjectStage projects={projects} />
          </div>
          <div className="on-small">
            <ProjectDeck projects={projects} />
          </div>
        </section>
      )}

      <section className="py-20 sm:py-32">
        <div className="wrap mb-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 sm:mb-14">
          <h2 className="text-[clamp(3rem,7vw,7rem)]">Experience</h2>
          <Link href="/about" className="link text-lg font-semibold">
            More about me
          </Link>
        </div>
        <ul className="border-b border-ink">
          {experiences.map((experience) => (
            <li
              key={experience.id}
              className="row-invert wrap grid gap-x-8 gap-y-2 border-t border-ink py-7 md:grid-cols-[1fr_3fr_2fr] md:items-baseline md:py-9"
            >
              <p>{experience.period}</p>
              <h3 className="text-3xl tracking-[-0.04em] md:text-[clamp(2rem,3.4vw,3.5rem)]">
                {experience.company.replace(/\s*\(.*\)$/, "")}
              </h3>
              <p>{experience.role}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
