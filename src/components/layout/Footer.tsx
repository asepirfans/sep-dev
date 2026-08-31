import React from "react";
import Link from "next/link";
import { Mail, MapPin, Award } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { getSiteProfile } from "@/lib/queries/projects";

export async function Footer() {
  const profile = await getSiteProfile();

  const certifications = profile.certifications || [
    "Certified Junior Automation Maintenance Engineer (BNSP)",
    "Distinction Graduate — Bangkit Academy (Google, Gojek, Tokopedia)",
    "Certified Electrical Maintenance Technician (BNSP)",
  ];

  return (
    <footer className="w-full bg-[#090b0e] border-t border-[#1d232f] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h4 className="text-sm font-semibold text-[#f0f3f6] tracking-tight mb-2">
              {profile.name}
            </h4>
            <p className="text-xs text-[#8b9bb4] leading-relaxed mb-3">
              {profile.bio || "Software & Automation Engineer specializing in industrial IoT, PLC & Modbus systems, computer vision / OCR, and reliable backend services."}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
              <MapPin className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>{profile.location || "Garut, West Java, Indonesia"}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#7e8eab] mb-3">
              Direct Channels
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={`mailto:${profile.email || "asepirfans.9c@gmail.com"}`}
                  className="text-[#94a3b8] hover:text-[#f59e0b] flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{profile.email || "asepirfans.9c@gmail.com"}</span>
                </a>
              </li>
              {profile.linkedin && (
                <li>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#94a3b8] hover:text-[#f59e0b] flex items-center gap-2 transition-colors"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    <span>{profile.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                </li>
              )}
              {profile.github && (
                <li>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#94a3b8] hover:text-[#f59e0b] flex items-center gap-2 transition-colors"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>{profile.github.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#7e8eab] mb-3">
              Honors & Certifications
            </h4>
            <div className="space-y-2 text-xs text-[#8b9bb4]">
              {certifications.map((item: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2">
                  <Award className="w-3.5 h-3.5 text-[#f59e0b] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#171b24] flex flex-col sm:flex-row items-center justify-between text-xs text-[#525f7a] gap-4">
          <p>© {new Date().getFullYear()} {profile.name}. Designed with engineering rigor.</p>
          <div className="flex items-center gap-4">
            <Link href="/projects" className="hover:text-[#94a3b8] transition-colors">
              Projects
            </Link>
            <Link href="/about" className="hover:text-[#94a3b8] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#94a3b8] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
