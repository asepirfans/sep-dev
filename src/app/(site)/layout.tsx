import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnimatedGridBackground } from "@/components/ui/AnimatedGridBackground";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { getAllPublishedProjects, getSiteProfile } from "@/lib/queries/projects";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [projects, profile] = await Promise.all([
    getAllPublishedProjects(),
    getSiteProfile(),
  ]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#0d0f12] text-[#f0f3f6] overflow-x-clip">
      {/* Dynamic Animated Technical Grid Background */}
      <AnimatedGridBackground />

      {/* Global Command Palette (Ctrl+K) */}
      <CommandPalette projects={projects} resumeUrl={profile?.resumeUrl} />

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col flex-1">
        <Header resumeUrl={profile?.resumeUrl} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
