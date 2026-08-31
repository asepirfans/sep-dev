import React from "react";
import Link from "next/link";
import { getFeaturedProjects, getSiteProfile, getSiteStats } from "@/lib/queries/projects";
import { FeaturedProjectsSection } from "@/components/site/FeaturedProjectsSection";
import { InteractiveTerminalCard } from "@/components/site/InteractiveTerminalCard";
import {
  ArrowRight,
  Cpu,
  Eye,
  Network,
  Layers,
  ShieldCheck,
  FileText,
  ChevronRight,
  ChevronDown,
  User,
  Zap,
  Mail,
  MessageSquare,
} from "lucide-react";

export const revalidate = 3600;

export default async function HomePage() {
  const [featuredProjects, profile, stats] = await Promise.all([
    getFeaturedProjects(),
    getSiteProfile(),
    getSiteStats(),
  ]);

  const focusAreas = [
    {
      icon: Cpu,
      title: "Industrial Automation & PLCs",
      description:
        "Programming and optimizing Mitsubishi, Omron, and Siemens PLCs, Modbus communication, sensor acquisition, and pneumatic actuator integration.",
    },
    {
      icon: Eye,
      title: "Computer Vision & Edge AI",
      description:
        "Developing real-time OCR inspection systems and fine-tuned YOLO object detection models for inline automated defect (NG) classification.",
    },
    {
      icon: Network,
      title: "Industrial IoT & Telemetry",
      description:
        "Streaming machine telemetry via ESP32 microcontrollers, Modbus protocol, and custom web dashboards for real-time factory monitoring.",
    },
    {
      icon: Layers,
      title: "Full-Stack Factory Software",
      description:
        "Engineering complete internal digital systems from scratch (QC incoming goods, production tracking, overtime logs) to eliminate paper workflows.",
    },
  ];

  return (
    <div className="flex flex-col items-center">
      {/* 1. HERO SECTION - Clean 100vh Fullscreen Viewport */}
      <section className="relative w-full min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-8 sm:pt-12 pb-6 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] bg-gradient-to-tr from-[#f59e0b]/10 via-[#38bdf8]/5 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Hero Copy & Value Proposition */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 text-left">
            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#13161c] border border-[#232936] text-[11px] font-mono text-[#cbd5e1] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Available for Automation & Software Roles</span>
            </div>

            {/* Main Headline with Name */}
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block font-semibold">
                Software & Automation Engineer
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#f0f3f6] leading-[1.12]">
                Asep Irfan Setiawan
              </h1>
              <p className="text-base sm:text-lg font-mono text-[#cbd5e1] font-normal">
                Bridging{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f59e0b] via-[#fbbf24] to-[#f59e0b] font-semibold">
                  Industrial Hardware
                </span>{" "}
                & Intelligent Software.
              </p>
            </div>

            {/* Brief Introduction */}
            <p className="text-base text-[#94a3b8] leading-relaxed max-w-xl">
              Software & Automation Engineer focused on building practical software systems and eliminating repetitive work through reliable automation.
            </p>

            {/* CTA Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#selected-projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs font-mono transition-colors shadow-sm cursor-pointer"
              >
                <span>Explore Case Studies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#13161c] hover:bg-[#1a202c] text-[#cbd5e1] hover:text-white border border-[#232936] text-xs font-mono transition-colors"
              >
                <span>Engineering Profile</span>
              </Link>
              <a
                href={profile.resumeUrl || "/CV_Asep_Irfan_Setiawan.pdf"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#13161c] hover:bg-[#1a202c] text-[#8b9bb4] hover:text-[#f0f3f6] border border-[#232936] text-xs font-mono transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span>Resume (PDF)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive System Telemetry Terminal */}
          <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
            <InteractiveTerminalCard profile={profile} stats={stats} />
          </div>
        </div>

        {/* Scroll Indicator Prompt */}
        <div className="pt-4 pb-2 flex items-center justify-center">
          <a
            href="#selected-projects"
            className="inline-flex flex-col items-center gap-1.5 text-[11px] font-mono text-[#64748b] hover:text-[#f59e0b] transition-colors"
          >
            <span>Scroll to explore case studies</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#f59e0b]" />
          </a>
        </div>
      </section>

      {/* 2. SELECTED PROJECTS WITH COLLECTION TABS (STARRED / FEATURED ONLY) */}
      <FeaturedProjectsSection projects={featuredProjects} />

      {/* 3. TECHNICAL FOCUS AREAS */}
      <section className="py-16 sm:py-20 bg-[#101319]/80 border-y border-[#232936] w-full">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] block mb-1">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f0f3f6] mb-3">
              Engineering Focus Areas
            </h2>
            <p className="text-sm sm:text-base text-[#94a3b8]">
              Operating at the intersection of embedded electronics, machine vision, PLC automation, and scalable cloud software.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {focusAreas.map((area, idx) => {
              const Icon = area.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-lg bg-[#13161c] border border-[#232936] hover:border-[#384256] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-md bg-[#171b24] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#f0f3f6] mb-2">{area.title}</h3>
                    <p className="text-xs text-[#8b9bb4] leading-relaxed">{area.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ABOUT INTRO CARD */}
      <section className="py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="bg-gradient-to-r from-[#13161c] to-[#171b24] border border-[#232936] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#384256] transition-colors shadow-lg">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#f59e0b]">
              <User className="w-3.5 h-3.5" />
              <span>Background & Engineering Journey</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#f0f3f6] tracking-tight">
              Asep Irfan Setiawan
            </h3>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              Automation & software engineer with a hands-on track record in PLC hardware systems, industrial edge AI, and factory digitalization.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#171b24] hover:bg-[#202634] text-[#f0f3f6] hover:text-white border border-[#2d3748] text-xs font-mono font-medium transition-colors group whitespace-nowrap"
            >
              <span>View Full Background & Timeline</span>
              <ArrowRight className="w-4 h-4 text-[#f59e0b] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION SECTION */}
      <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#171b24] via-[#13161c] to-[#0d0f12] border border-[#232936] p-8 sm:p-14 text-center shadow-2xl">
          {/* Ambient subtle background glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-b from-[#f59e0b]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            {/* Status pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Available for Engineering Roles & Automation Projects</span>
            </div>

            {/* Headline */}
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#f0f3f6] leading-tight">
              Ready to Automate or Build Your Next System?
            </h2>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#94a3b8] leading-relaxed">
              Whether you need PLC programming, Vision AI defect inspection, or factory web digitalization — I&apos;m always open to discussing new opportunities and technical challenges.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#f59e0b] hover:bg-[#d97706] text-black font-bold text-xs font-mono transition-all shadow-lg shadow-[#f59e0b]/20 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Start a Conversation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <a
                href="https://wa.me/6282128165732?text=Halo%20Asep,%20saya%20tertarik%20dengan%20portofolio%20engineering%20Anda."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#10b981]/15 hover:bg-[#10b981]/25 text-[#10b981] hover:text-emerald-300 border border-[#10b981]/30 text-xs font-mono font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Direct</span>
              </a>

              <a
                href="mailto:asepirfans.9c@gmail.com"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#171b24] hover:bg-[#202634] text-[#cbd5e1] hover:text-white border border-[#2d3748] text-xs font-mono font-medium transition-colors"
              >
                <span>asepirfans.9c@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
