import React from "react";
import Link from "next/link";
import { FolderKanban, LayoutDashboard, Settings, ArrowLeft, Shield, LogOut, Briefcase } from "lucide-react";
import { logoutAdminAction } from "@/lib/actions/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-[#090b0e] text-[#f0f3f6]">
      {/* Desktop Sidebar */}
      <aside className="w-64 border-r border-[#1d232f] bg-[#0d0f12] flex flex-col shrink-0 hidden md:flex">
        <div className="p-6 border-b border-[#1d232f] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-[#171b24] border border-[#2d3748] flex items-center justify-center text-[#f59e0b]">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#f0f3f6]">
                Portfolio CMS
              </div>
              <div className="text-[10px] font-mono text-[#64748b]">Private Admin</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 text-sm font-medium">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24] transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-[#f59e0b]" />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/projects"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24] transition-colors"
          >
            <FolderKanban className="w-4 h-4 text-[#38bdf8]" />
            <span>Projects & Case Studies</span>
          </Link>
          <Link
            href="/admin/about"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24] transition-colors"
          >
            <Briefcase className="w-4 h-4 text-[#10b981]" />
            <span>About & Experience</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#171b24] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#a78bfa]" />
            <span>Site Settings</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-[#1d232f] space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs font-mono text-[#8b9bb4] hover:text-[#f0f3f6] hover:bg-[#171b24] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </Link>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-mono text-red-400 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-[#1d232f] bg-[#0d0f12] px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="md:hidden text-xs font-mono text-[#f59e0b] flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public</span>
            </Link>
            <span className="text-[11px] sm:text-xs font-mono text-[#64748b] truncate max-w-[200px] sm:max-w-none">
              Supabase PostgreSQL DB • Storage Connected
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block text-xs font-mono text-[#94a3b8] bg-[#171b24] px-3 py-1 rounded border border-[#232936]">
              Admin: asepirfans.9c@gmail.com
            </div>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="px-2.5 py-1 rounded bg-[#171b24] border border-[#232936] text-xs font-mono text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1 cursor-pointer"
                title="Log out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </header>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex items-center justify-around bg-[#13161c] border-b border-[#1d232f] py-2 px-2 text-xs font-mono">
          <Link
            href="/admin"
            className="px-2.5 py-1.5 rounded text-[#94a3b8] hover:text-[#f0f3f6] flex items-center gap-1"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/projects"
            className="px-2.5 py-1.5 rounded text-[#94a3b8] hover:text-[#f0f3f6] flex items-center gap-1"
          >
            <FolderKanban className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Projects</span>
          </Link>
          <Link
            href="/admin/about"
            className="px-2.5 py-1.5 rounded text-[#94a3b8] hover:text-[#f0f3f6] flex items-center gap-1"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#10b981]" />
            <span>About</span>
          </Link>
          <Link
            href="/admin/settings"
            className="px-2.5 py-1.5 rounded text-[#94a3b8] hover:text-[#f0f3f6] flex items-center gap-1"
          >
            <Settings className="w-3.5 h-3.5 text-[#a78bfa]" />
            <span>Settings</span>
          </Link>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
