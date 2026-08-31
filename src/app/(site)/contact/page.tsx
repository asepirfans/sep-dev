import React from "react";
import type { Metadata } from "next";
import { getSiteProfile } from "@/lib/queries/projects";
import { Mail, MapPin, FileText, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Contact & Collaboration — Asep Irfan Setiawan",
  description:
    "Get in touch with Asep Irfan Setiawan for software engineering, industrial automation, and technical collaboration.",
};

export default async function ContactPage() {
  const profile = await getSiteProfile();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-12">
        <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block mb-2">
          Communication Channels
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#f0f3f6] mb-4">
          Let's Start a Conversation
        </h1>
        <p className="text-base text-[#cbd5e1] leading-relaxed mb-4">
          I'm open to conversations around software engineering, workflow automation, backend systems, internal tools, and technical collaboration.
        </p>
        <p className="text-sm text-[#8b9bb4] leading-relaxed">
          If you have a process that is too manual, an industrial line that needs telemetry or computer vision inspection, or a product that needs a reliable engineering foundation, feel free to get in touch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {/* Email Card */}
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 flex flex-col justify-between hover:border-[#384256] transition-colors">
          <div className="mb-4">
            <div className="w-10 h-10 rounded bg-[#1c222e] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mb-4">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#f0f3f6] mb-1">Direct Email</h3>
            <p className="text-xs text-[#8b9bb4]">
              Fastest channel for project inquiries and engineering opportunities.
            </p>
          </div>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center justify-between text-sm font-mono text-[#f59e0b] hover:underline pt-3 border-t border-[#1d232f]"
          >
            <span>{profile.email}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* LinkedIn Card */}
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 flex flex-col justify-between hover:border-[#384256] transition-colors">
          <div className="mb-4">
            <div className="w-10 h-10 rounded bg-[#1c222e] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mb-4">
              <LinkedinIcon className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#f0f3f6] mb-1">LinkedIn Network</h3>
            <p className="text-xs text-[#8b9bb4]">
              Connect for professional networking and career discussions.
            </p>
          </div>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between text-sm font-mono text-[#f59e0b] hover:underline pt-3 border-t border-[#1d232f]"
          >
            <span>linkedin.com/in/asepirfans</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* GitHub Card */}
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 flex flex-col justify-between hover:border-[#384256] transition-colors">
          <div className="mb-4">
            <div className="w-10 h-10 rounded bg-[#1c222e] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mb-4">
              <GithubIcon className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#f0f3f6] mb-1">GitHub Repositories</h3>
            <p className="text-xs text-[#8b9bb4]">
              View open-source experiments, scripts, and software tools.
            </p>
          </div>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between text-sm font-mono text-[#f59e0b] hover:underline pt-3 border-t border-[#1d232f]"
          >
            <span>github.com/asepirfans</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Location & Resume */}
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 flex flex-col justify-between hover:border-[#384256] transition-colors">
          <div className="mb-4">
            <div className="w-10 h-10 rounded bg-[#1c222e] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#f0f3f6] mb-1">Base Location</h3>
            <p className="text-xs text-[#8b9bb4]">
              {profile.location} (WIB / UTC+7). Available for on-site & remote work.
            </p>
          </div>
          <a
            href={profile.resumeUrl || "/CV_Asep_Irfan_Setiawan.pdf"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between text-sm font-mono text-[#cbd5e1] hover:text-white pt-3 border-t border-[#1d232f]"
          >
            <span className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#f59e0b]" />
              View Printable CV
            </span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
