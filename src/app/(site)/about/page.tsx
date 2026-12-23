import type { Metadata } from "next";
import { getSiteProfile, getAllTechnologies, getSiteExperiences } from "@/lib/queries/projects";
import { qrShape } from "@/lib/utils/qr";
import { whatsappUrl } from "@/lib/utils/site";
import { IdCard } from "@/components/site/IdCard";
import { LitText } from "@/components/site/LitText";
import { ScrollMotion } from "@/components/site/ScrollMotion";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "About",
  description: "Experience, education, certifications and skills of Asep Irfan Setiawan.",
};

const DEFAULT_PHILOSOPHY =
  "I prefer straightforward systems over clever complexity. Good engineering should make a product easier to understand, operate, debug, and extend.";

export default async function AboutPage() {
  const [profile, techs, experiences] = await Promise.all([
    getSiteProfile(),
    getAllTechnologies(),
    getSiteExperiences(),
  ]);

  const skillGroups = [...new Set(techs.map((tech) => tech.category || "Other"))].map((category) => ({
    category,
    names: techs.filter((tech) => (tech.category || "Other") === category).map((tech) => tech.name),
  }));
  const school = profile.educationSchool || "Politeknik Manufaktur Bandung";
  const educationDetail: string = profile.educationDetail || "";
  // The saved detail may repeat the school name; show the degree there instead.
  const degree = educationDetail.startsWith(school)
    ? educationDetail.replace(school, profile.education)
    : educationDetail || profile.education;
  const certifications: string[] = profile.certifications ?? [];

  const thesis: string =
    profile.educationThesis ||
    "Design of an IoT-Based Tomato Plant Disease Monitoring and Early Detection System with Android Application.";

  return (
    <ScrollMotion>
      <section data-motion="pin" className="pinned badge-scene bg-ink text-white">
        <div className="wrap sticky top-0 flex h-svh flex-col justify-end overflow-x-clip pb-6 lg:justify-between lg:pt-24 lg:pb-10">
          <h1 data-beside-card="" className="badge-name intro-rise text-[min(6.2vw,2.75rem)] leading-none lg:text-3xl">{profile.name}</h1>
          <div data-below-card="" className="badge-text flex flex-col gap-6 lg:contents">
            <LitText
              text={profile.bio}
              className="max-w-[32ch] text-[min(8.2vw,4.7svh)] leading-[1.04] font-bold tracking-[-0.045em] lg:max-w-[62%] lg:text-[clamp(2rem,min(4.4vw,8.5svh),5.5rem)] lg:leading-[1.02]"
            />
            <div className="min-h-12">
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
                  Open CV
                </a>
              )}
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 z-10">
            <IdCard name={profile.name} role={profile.title} qr={qrShape(whatsappUrl(profile.phone) ?? "https://asepirfans.web.id/contact")} />
          </div>
        </div>
      </section>

      <section className="wrap py-20 sm:py-32">
        <h2 className="mb-14 text-[clamp(3rem,9vw,9.5rem)] sm:mb-20">Experience</h2>
        <ol>
          {experiences.map((experience) => {
            const points = Array.isArray(experience.points) ? experience.points : [experience.points];
            return (
              <li key={experience.id} data-motion className="job grid gap-x-[5vw] gap-y-8 pb-20 pl-6 sm:pb-28 sm:pl-12 lg:grid-cols-2">
                <div className="self-start lg:sticky lg:top-28">
                  <p className="text-lg">{experience.period}</p>
                  <h3 className="mt-3 text-[clamp(2.25rem,4.4vw,4.75rem)] leading-[0.95] tracking-[-0.045em]">
                    {experience.company.replace(/\s*\(.*\)$/, "")}
                  </h3>
                  <p className="mt-4 text-lg font-semibold">{experience.role}</p>
                  {experience.location && <p className="text-soft">{experience.location}</p>}
                </div>
                <ul className="job-points">
                  {points.filter(Boolean).map((point, index) => (
                    <li
                      key={point}
                      style={{ "--item": index } as React.CSSProperties}
                      className="border-t border-line py-5 text-lg leading-snug sm:text-xl"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>

      <section data-motion="pin" className="pinned bg-ink text-white">
        <div className="wrap sticky top-0 flex h-svh flex-col justify-center gap-8 pt-16">
          <h2 className="text-2xl sm:text-3xl">How I work</h2>
          <LitText
            text={profile.philosophy || DEFAULT_PHILOSOPHY}
            className="max-w-[32ch] text-[clamp(2rem,min(6vw,10.5svh),7rem)] leading-[1.02] font-bold tracking-[-0.045em]"
          />
        </div>
      </section>

      {skillGroups.length > 0 && (
        <section className="overflow-x-clip py-20 sm:py-32">
          <div className="wrap">
            <h2 className="mb-14 text-[clamp(3rem,9vw,9.5rem)] sm:mb-20">Skills</h2>
            <div className="space-y-14 sm:space-y-20">
              {skillGroups.map((group, groupIndex) => (
                <div key={group.category} data-motion style={{ "--side": groupIndex % 2 ? -1 : 1 } as React.CSSProperties}>
                  <h3 className="mb-5 text-xl">{group.category}</h3>
                  <ul className="flex flex-wrap gap-2 sm:gap-3">
                    {group.names.map((name, index) => (
                      <li
                        key={name}
                        style={{ "--item": index } as React.CSSProperties}
                        className="skill rounded-full border-2 border-ink px-5 py-2 text-lg font-semibold tracking-[-0.02em] sm:px-8 sm:py-3.5 sm:text-[clamp(1.4rem,2.3vw,2.4rem)]"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20 sm:pb-32">
        <div data-motion className="wrap">
          <div className="rise">
            <h2 className="text-2xl sm:text-3xl">Education</h2>
            <h3 className="mt-5 max-w-[16ch] text-[clamp(2.5rem,6.6vw,7rem)] leading-[0.93] tracking-[-0.05em]">{school}</h3>
            <div className="mt-8 grid gap-x-[5vw] gap-y-4 text-lg sm:text-xl lg:grid-cols-2">
              <p className="font-semibold">{degree}</p>
              <p className="max-w-[48ch]">Thesis: {thesis}</p>
            </div>
          </div>
        </div>

        {certifications.length > 0 && (
          <div className="mt-20 sm:mt-28">
            <h2 className="wrap mb-8 text-2xl sm:text-3xl">Certifications</h2>
            <ul className="border-b border-ink">
              {certifications.map((certification) => (
                <li
                  key={certification}
                  className="row-invert wrap border-t border-ink py-6 text-xl font-bold tracking-[-0.03em] sm:py-8 sm:text-[clamp(1.5rem,2.8vw,3rem)] sm:leading-tight"
                >
                  {certification}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </ScrollMotion>
  );
}
