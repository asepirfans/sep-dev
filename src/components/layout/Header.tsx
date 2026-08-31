"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Terminal, Menu, X, Search } from "lucide-react";

interface HeaderProps {
  resumeUrl?: string | null;
}

export function Header({ resumeUrl }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const activeResumeUrl =
    resumeUrl ||
    "https://weqnhbkrhwqbbcziyahx.supabase.co/storage/v1/object/public/assets/resumes/CV_Asep_Irfan_Setiawan.pdf";

  const navLinks = [
    { name: "Projects", href: "/projects" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const handleOpenPalette = () => {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0d0f12]/85 backdrop-blur-md border-b border-[#232936] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="w-8 h-8 rounded bg-[#171b24] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] group-hover:border-[#f59e0b]/60 transition-colors">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-[#f0f3f6] group-hover:text-white transition-colors leading-tight">
              Asep Irfan Setiawan
            </div>
            <div className="hidden sm:block text-[11px] font-mono text-[#7e8eab] leading-none">
              Software & Automation Engineer
            </div>
          </div>
        </Link>

        {/* Desktop Navigation & Command Palette Trigger */}
        <div className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium">
          {/* Quick Search Shortcut Pill */}
          <button
            type="button"
            onClick={handleOpenPalette}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#13161c] hover:bg-[#1f2633] text-[#8b9bb4] hover:text-[#f0f3f6] border border-[#232936] text-xs font-mono transition-all cursor-pointer shadow-sm group"
          >
            <Search className="w-3.5 h-3.5 text-[#f59e0b] group-hover:scale-110 transition-transform" />
            <span className="text-[#cbd5e1]">Search...</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#1d232f] text-[10px] text-[#94a3b8] border border-[#2d3748] flex items-center gap-0.5">
              <span>Ctrl</span>
              <span>K</span>
            </kbd>
          </button>

          <nav className="flex items-center gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                    isActive
                      ? "text-[#f59e0b] bg-[#171b24] font-semibold"
                      : "text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <a
              href={activeResumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono bg-[#1a1f2c] hover:bg-[#232936] text-[#cbd5e1] border border-[#2d3748] transition-colors hover:text-[#f59e0b]"
            >
              <FileText className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>Resume</span>
            </a>
          </nav>
        </div>

        {/* Mobile Buttons: Search + Hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={handleOpenPalette}
            className="p-2 rounded-md bg-[#171b24] border border-[#232936] text-[#cbd5e1] hover:text-[#f59e0b]"
            aria-label="Open search palette"
          >
            <Search className="w-4 h-4 text-[#f59e0b]" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-md bg-[#171b24] border border-[#232936] text-[#cbd5e1] hover:text-[#f59e0b] focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#232936] bg-[#0f1217] px-4 pt-3 pb-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-md text-sm font-mono transition-colors ${
                    isActive
                      ? "bg-[#171b24] text-[#f59e0b] font-semibold border-l-2 border-[#f59e0b]"
                      : "text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#1d232f]">
            <a
              href={activeResumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-md bg-[#1a1f2c] text-xs font-mono text-[#cbd5e1] border border-[#2d3748] hover:text-[#f59e0b]"
            >
              <FileText className="w-4 h-4 text-[#f59e0b]" />
              <span>Download Resume (PDF)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
