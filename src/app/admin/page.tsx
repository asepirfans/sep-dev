import React from "react";
import Link from "next/link";
import { getAdminProjects } from "@/lib/queries/projects";
import { FolderKanban, Plus, CheckCircle2, Clock, Star, Edit, ArrowUpRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const revalidate = 0; // Dynamic admin dashboard

export default async function AdminDashboardPage() {
  const projects = await getAdminProjects();

  const total = projects.length;
  const published = projects.filter((p) => p.status === "published").length;
  const drafts = projects.filter((p) => p.status === "draft").length;
  const featured = projects.filter((p) => p.featured).length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1d232f]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#f0f3f6]">Admin Overview</h1>
          <p className="text-xs font-mono text-[#8b9bb4]">
            Manage project case studies, publication status, and site configurations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Case Study</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-5">
          <div className="flex items-center justify-between text-[#8b9bb4] mb-2 text-xs font-mono">
            <span>Total Projects</span>
            <FolderKanban className="w-4 h-4 text-[#94a3b8]" />
          </div>
          <div className="text-2xl font-bold text-[#f0f3f6]">{total}</div>
          <div className="text-[11px] text-[#64748b] mt-1">In PostgreSQL database</div>
        </div>

        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-5">
          <div className="flex items-center justify-between text-[#8b9bb4] mb-2 text-xs font-mono">
            <span>Published</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">{published}</div>
          <div className="text-[11px] text-[#64748b] mt-1">Visible on public site</div>
        </div>

        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-5">
          <div className="flex items-center justify-between text-[#8b9bb4] mb-2 text-xs font-mono">
            <span>Drafts</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{drafts}</div>
          <div className="text-[11px] text-[#64748b] mt-1">Work in progress</div>
        </div>

        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-5">
          <div className="flex items-center justify-between text-[#8b9bb4] mb-2 text-xs font-mono">
            <span>Featured</span>
            <Star className="w-4 h-4 text-[#f59e0b]" />
          </div>
          <div className="text-2xl font-bold text-[#f59e0b]">{featured}</div>
          <div className="text-[11px] text-[#64748b] mt-1">Shown on homepage</div>
        </div>
      </div>

      {/* Recent Projects Table Preview */}
      <div className="bg-[#13161c] border border-[#232936] rounded-lg overflow-hidden">
        <div className="p-5 border-b border-[#232936] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#f0f3f6] uppercase tracking-wider font-mono">
            Recent Projects
          </h2>
          <Link
            href="/admin/projects"
            className="text-xs font-mono text-[#f59e0b] hover:underline flex items-center gap-1"
          >
            <span>Manage all</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#1d232f]">
          {projects.slice(0, 5).map((p) => (
            <div
              key={p.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#171b24] transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-[#f0f3f6]">{p.title}</span>
                  {p.featured && (
                    <Badge variant="accent" className="text-[10px]">
                      Featured
                    </Badge>
                  )}
                  <Badge
                    variant={p.status === "published" ? "success" : "muted"}
                    className="text-[10px] uppercase font-mono"
                  >
                    {p.status}
                  </Badge>
                </div>
                <div className="text-xs font-mono text-[#64748b]">
                  {p.category} • Updated {new Date(p.updatedAt).toLocaleDateString()}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/projects/${p.slug}`}
                  target="_blank"
                  className="px-3 py-1.5 rounded text-xs font-mono bg-[#1a1f2c] text-[#8b9bb4] hover:text-[#f0f3f6] border border-[#232936] flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Preview</span>
                </Link>
                <Link
                  href={`/admin/projects/${p.id}/edit`}
                  className="px-3 py-1.5 rounded text-xs font-mono bg-[#f59e0b]/10 text-[#f59e0b] hover:bg-[#f59e0b]/20 border border-[#f59e0b]/30 flex items-center gap-1"
                >
                  <Edit className="w-3 h-3" />
                  <span>Edit</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
