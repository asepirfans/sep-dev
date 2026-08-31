"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FolderKanban,
  FileText,
  MessageSquare,
  Mail,
  Home,
  User,
  Send,
  Shield,
  ArrowRight,
  Sparkles,
  Command as CommandIcon,
  X,
  Code2,
  Globe,
} from "lucide-react";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt?: string | null;
}

interface CommandPaletteProps {
  projects?: ProjectItem[];
  resumeUrl?: string;
}

interface PaletteAction {
  id: string;
  title: string;
  subtitle?: string;
  category: "PROJECTS" | "NAVIGATION" | "ACTIONS" | "SOCIAL";
  icon: React.ComponentType<{ className?: string }>;
  perform: () => void;
  external?: boolean;
}

export function CommandPalette({ projects = [], resumeUrl = "/CV_Asep_Irfan_Setiawan.pdf" }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Listen for global Ctrl+K / Cmd+K and custom event
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => setIsOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleCustomOpen);
    };
  }, [isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Build all searchable actions
  const allActions: PaletteAction[] = [
    // 1. Projects
    ...projects.map((p) => ({
      id: `proj-${p.id}`,
      title: p.title,
      subtitle: `Case Study • ${p.category}`,
      category: "PROJECTS" as const,
      icon: FolderKanban,
      perform: () => {
        router.push(`/projects/${p.slug}`);
        setIsOpen(false);
      },
    })),

    // 2. Navigation
    {
      id: "nav-home",
      title: "Home",
      subtitle: "Engineering Portfolio & Hero",
      category: "NAVIGATION",
      icon: Home,
      perform: () => {
        router.push("/");
        setIsOpen(false);
      },
    },
    {
      id: "nav-projects",
      title: "All Case Studies & Projects",
      subtitle: "Explore PLC, Vision AI, IoT & Web projects",
      category: "NAVIGATION",
      icon: FolderKanban,
      perform: () => {
        router.push("/projects");
        setIsOpen(false);
      },
    },
    {
      id: "nav-about",
      title: "About & Engineering Profile",
      subtitle: "Work timeline, education, philosophy & skills",
      category: "NAVIGATION",
      icon: User,
      perform: () => {
        router.push("/about");
        setIsOpen(false);
      },
    },
    {
      id: "nav-contact",
      title: "Contact & Collaboration",
      subtitle: "Get in touch or start an engineering discussion",
      category: "NAVIGATION",
      icon: Send,
      perform: () => {
        router.push("/contact");
        setIsOpen(false);
      },
    },

    // 3. Quick Actions
    {
      id: "act-cv",
      title: "Download Full Resume / CV",
      subtitle: "Official PDF Document (Supabase Storage)",
      category: "ACTIONS",
      icon: FileText,
      perform: () => {
        window.open(resumeUrl, "_blank");
        setIsOpen(false);
      },
      external: true,
    },
    {
      id: "act-wa",
      title: "Direct WhatsApp Message",
      subtitle: "+62 821-2816-5732 (Instant Collaboration)",
      category: "ACTIONS",
      icon: MessageSquare,
      perform: () => {
        window.open(
          "https://wa.me/6282128165732?text=Halo%20Mas%20Asep,%20saya%20melihat%20portofolio%20Anda%20dan%20tertarik%20untuk%20diskusi%20proyek.",
          "_blank"
        );
        setIsOpen(false);
      },
      external: true,
    },
    {
      id: "act-email",
      title: "Send Direct Email",
      subtitle: "asepirfans.9c@gmail.com",
      category: "ACTIONS",
      icon: Mail,
      perform: () => {
        window.open("mailto:asepirfans.9c@gmail.com", "_blank");
        setIsOpen(false);
      },
      external: true,
    },

    // 4. Social & Admin
    {
      id: "act-github",
      title: "GitHub Profile (@asepirfans)",
      subtitle: "Explore open-source repositories & source code",
      category: "SOCIAL",
      icon: GithubIcon,
      perform: () => {
        window.open("https://github.com/asepirfans", "_blank");
        setIsOpen(false);
      },
      external: true,
    },
    {
      id: "act-linkedin",
      title: "LinkedIn Profile",
      subtitle: "linkedin.com/in/asepirfans",
      category: "SOCIAL",
      icon: LinkedinIcon,
      perform: () => {
        window.open("https://linkedin.com/in/asepirfans", "_blank");
        setIsOpen(false);
      },
      external: true,
    },
    {
      id: "act-admin",
      title: "Admin Portal CMS",
      subtitle: "Manage projects, About profile, and site settings",
      category: "ACTIONS",
      icon: Shield,
      perform: () => {
        router.push("/admin");
        setIsOpen(false);
      },
    },
  ];

  // Filter actions based on query
  const filteredActions = allActions.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q)
    );
  });

  // Handle keyboard arrows and Enter
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filteredActions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredActions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev === 0 ? filteredActions.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filteredActions[selectedIndex]?.perform();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      {/* Click outside backdrop */}
      <div className="fixed inset-0" onClick={() => setIsOpen(false)} />

      {/* Modal Box */}
      <div
        className="relative w-full max-w-2xl bg-[#0d0f12] border border-[#2d3748] rounded-xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#232936] flex items-center gap-3 bg-[#13161c]">
          <Search className="w-5 h-5 text-[#f59e0b] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, project name, or technology (e.g. PLC, YOLO, Modbus)..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#f0f3f6] placeholder-[#64748b] focus:outline-none font-mono"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded text-[#64748b] hover:text-[#cbd5e1]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#1f2633] text-[10px] font-mono text-[#8b9bb4] border border-[#2d3748]">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-[#171b24] max-h-[420px]">
          {filteredActions.length === 0 ? (
            <div className="py-12 text-center text-[#64748b] font-mono text-xs">
              No matching projects or commands found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredActions.map((action, idx) => {
              const Icon = action.icon;
              const isSelected = idx === selectedIndex;

              return (
                <div
                  key={action.id}
                  onClick={() => action.perform()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#1f2633] text-[#f0f3f6] border border-[#3b475c]"
                      : "text-[#cbd5e1] hover:bg-[#151921]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-[#f59e0b]/20 border-[#f59e0b]/40 text-[#f59e0b]"
                          : "bg-[#171b24] border-[#232936] text-[#8b9bb4]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs sm:text-sm truncate">
                        {action.title}
                      </div>
                      {action.subtitle && (
                        <div className="text-[11px] font-mono text-[#7e8eab] truncate">
                          {action.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider px-2 py-0.5 rounded bg-[#0a0c10] border border-[#1d232f]">
                      {action.category}
                    </span>
                    {isSelected && (
                      <ArrowRight className="w-4 h-4 text-[#f59e0b] animate-pulse" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Keyboard Hints */}
        <div className="p-3 bg-[#0a0c10] border-t border-[#1d232f] flex items-center justify-between text-[11px] font-mono text-[#64748b]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#171b24] border border-[#232936] text-[#cbd5e1]">
                ↑
              </kbd>{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-[#171b24] border border-[#232936] text-[#cbd5e1]">
                ↓
              </kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#171b24] border border-[#232936] text-[#cbd5e1]">
                ↵
              </kbd>{" "}
              select
            </span>
          </div>

          <div className="flex items-center gap-1">
            <CommandIcon className="w-3 h-3 text-[#f59e0b]" />
            <span>Developer Spotlight</span>
          </div>
        </div>
      </div>
    </div>
  );
}
