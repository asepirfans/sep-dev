import React from "react";
import type { Metadata } from "next";
import { getSiteProfile, getAllTechnologies, getSiteExperiences } from "@/lib/queries/projects";
import { TechTag } from "@/components/ui/TechTag";
import { Award, Briefcase, GraduationCap, ShieldCheck, Terminal, FileText } from "lucide-react";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "About & Engineering Profile — Asep Irfan Setiawan",
  description:
    "Professional background, engineering philosophy, automation experience, and technical skill matrix of Asep Irfan Setiawan.",
};

export default async function AboutPage() {
  const [profile, techs, experiences] = await Promise.all([
    getSiteProfile(),
    getAllTechnologies(),
    getSiteExperiences(),
  ]);

  // Group technologies by category
  const categories = Array.from(new Set(techs.map((t) => t.category || "General")));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Intro */}
      <div className="mb-12 pb-10 border-b border-[#232936]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block mb-2">
          Engineering Profile
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#f0f3f6] mb-4">
          {profile.name || "Asep Irfan Setiawan"}
        </h1>
        <p className="text-lg font-mono text-[#f59e0b] mb-6">
          {profile.currentRole || profile.title || "Software & Automation Engineer"}
        </p>
        <div className="space-y-4 text-base text-[#cbd5e1] leading-relaxed whitespace-pre-line">
          {profile.bio || (
            <>
              <p>
                I'm Asep Irfan Setiawan, a Software & Automation Engineer focused on building practical software systems and eliminating repetitive work through reliable automation.
              </p>
              <p>
                I enjoy working on problems where software needs to connect multiple systems, transform data, automate operational processes, or provide teams with tools that make their work simpler and more predictable.
              </p>
            </>
          )}
        </div>
        <div className="mt-6 flex items-center gap-4">
          <a
            href={profile.resumeUrl || "/CV_Asep_Irfan_Setiawan.pdf"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171b24] hover:bg-[#202634] text-[#cbd5e1] hover:text-white border border-[#2d3748] text-xs font-mono transition-colors shadow-sm"
          >
            <FileText className="w-4 h-4 text-[#f59e0b]" />
            <span>Download Full Resume (PDF)</span>
          </a>
        </div>
      </div>

      {/* Engineering Philosophy */}
      <section className="mb-14 bg-[#13161c] border border-[#232936] rounded-lg p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#f59e0b]" />
          <span>Engineering Philosophy</span>
        </h2>
        <div className="space-y-4 text-sm text-[#cbd5e1] leading-relaxed whitespace-pre-line">
          {profile.philosophy || (
            <>
              <p>
                I prefer straightforward systems over clever complexity. Good engineering should make a product easier to understand, operate, debug, and extend.
              </p>
              <p>
                When designing a solution, I pay attention not only to whether it works, but also to how it behaves when something fails, how easy it is to maintain, and whether the architecture still makes sense as the system grows.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Dynamic Experience Timeline */}
      <section className="mb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#f0f3f6] flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#f59e0b]" />
            <span>Professional Experience</span>
          </h2>
          <span className="text-xs font-mono text-[#8b9bb4]">
            {experiences.length} Position(s)
          </span>
        </div>

        <div className="space-y-8">
          {experiences.map((exp: any, idx: number) => (
            <div
              key={exp.id || idx}
              className="bg-[#13161c] border border-[#232936] rounded-lg p-6 hover:border-[#384256] transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                <h3 className="text-base font-bold text-[#f0f3f6]">{exp.role}</h3>
                <span className="text-xs font-mono text-[#f59e0b]">{exp.period}</span>
              </div>
              <div className="text-xs font-mono text-[#8b9bb4] mb-4">
                {exp.company} {exp.location ? `• ${exp.location}` : ""}
              </div>
              <ul className="space-y-2 text-xs text-[#cbd5e1] list-disc list-outside pl-4">
                {Array.isArray(exp.points) ? (
                  exp.points.map((point: string, pIdx: number) => (
                    <li key={pIdx} className="leading-relaxed">
                      {point}
                    </li>
                  ))
                ) : (
                  <li className="leading-relaxed">{exp.points}</li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <section className="mb-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#f59e0b]" />
            <span>Education</span>
          </h2>
          <div className="text-sm font-semibold text-[#f0f3f6] mb-1">
            {profile.educationSchool || "Politeknik Manufaktur Bandung"}
          </div>
          <div className="text-xs font-mono text-[#f59e0b] mb-2">
            {profile.educationDetail || "B.Eng. in Automation Engineering — GPA 3.62 / 4.00 (Cum Laude)"}
          </div>
          <p className="text-xs text-[#8b9bb4]">
            <strong>Thesis:</strong> {profile.educationThesis || "Design of an IoT-Based Tomato Plant Disease Monitoring and Early Detection System with Android Application."}
          </p>
        </div>

        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6">
          <h2 className="text-base font-bold text-[#f0f3f6] mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#f59e0b]" />
            <span>Professional Certifications</span>
          </h2>
          <div className="space-y-3 text-xs text-[#cbd5e1]">
            {profile.certifications && profile.certifications.length > 0 ? (
              profile.certifications.map((cert: string, cIdx: number) => (
                <div key={cIdx} className={cIdx > 0 ? "pt-2 border-t border-[#1d232f]" : ""}>
                  <div className="font-semibold text-[#f0f3f6]">{cert}</div>
                </div>
              ))
            ) : (
              <div>
                <div className="font-semibold text-[#f0f3f6]">Certified Junior Automation Maintenance Engineer</div>
                <div className="font-mono text-[#8b9bb4]">BNSP (Indonesian Professional Certification Authority)</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="bg-[#13161c] border border-[#232936] rounded-lg p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#f0f3f6] mb-6 flex items-center gap-2">
          <Terminal className="w-5 h-5 text-[#f59e0b]" />
          <span>Technical Toolkit & Core Skills</span>
        </h2>

        <div className="space-y-6">
          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#7e8eab] mb-2.5">
                {cat}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {techs
                  .filter((t) => (t.category || "General") === cat)
                  .map((tech) => (
                    <TechTag key={tech.id} name={tech.name} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
