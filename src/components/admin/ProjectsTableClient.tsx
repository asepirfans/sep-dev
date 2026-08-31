"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Project } from "@/db/schema";
import {
  togglePublishAction,
  toggleFeaturedAction,
  deleteProjectAction,
  reorderProjectsAction,
  autoSequenceProjectsAction,
} from "@/lib/actions/projects";
import { formatImageUrl } from "@/lib/utils/image";
import {
  Edit,
  Trash2,
  Star,
  StarOff,
  Globe,
  Lock,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  Loader2,
  Search,
  Cpu,
  Image as ImageIcon,
} from "lucide-react";

interface ProjectsTableClientProps {
  initialProjects: Project[];
}

type FilterTab = "all" | "industrial" | "personal";

export function ProjectsTableClient({ initialProjects }: ProjectsTableClientProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const isIndustrial = (p: Project) => {
    const cat = (p.category || "").toUpperCase();
    const title = (p.title || "").toLowerCase();
    
    if (
      cat === "PLC" ||
      cat === "AI" ||
      cat === "IOT" ||
      cat === "FACTORY_WEB" ||
      cat === "INDUSTRIAL_WEB" ||
      cat === "AUTOMATION"
    ) {
      return true;
    }

    if (cat === "WEB") {
      const isFactoryWeb =
        title.includes("overtime") ||
        title.includes("factory") ||
        title.includes("qc") ||
        title.includes("samjin") ||
        title.includes("incoming") ||
        title.includes("production") ||
        title.includes("inspection") ||
        title.includes("telemetry") ||
        title.includes("industrial");
      return isFactoryWeb;
    }

    return true;
  };

  const isPersonal = (p: Project) => !isIndustrial(p);

  const industrialProjects = projects.filter(isIndustrial);
  const personalProjects = projects.filter(isPersonal);

  const filteredProjects = projects.filter((p) => {
    // Tab filter
    if (activeFilter === "industrial" && !isIndustrial(p)) return false;
    if (activeFilter === "personal" && !isPersonal(p)) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.role && p.role.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
      );
    }

    return true;
  });

  const handleMove = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === projects.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    // Update displayOrder numbers sequentially
    const updated = reordered.map((p, i) => ({ ...p, displayOrder: i + 1 }));
    setProjects(updated);
    setIsReordering(true);

    const res = await reorderProjectsAction(updated.map((p) => p.id));
    if (res.success) {
      router.refresh();
    }
    setIsReordering(false);
  };

  const handleAutoSequence = async () => {
    setIsReordering(true);
    const res = await autoSequenceProjectsAction();
    if (res.success) {
      setProjects((prev) => prev.map((p, i) => ({ ...p, displayOrder: i + 1 })));
      router.refresh();
    }
    setIsReordering(false);
  };

  const handleTogglePublish = async (id: string, currentStatus: string) => {
    setLoadingId(id);
    const res = await togglePublishAction(id, currentStatus);
    if (res.success && res.status) {
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: res.status as any } : p))
      );
      router.refresh();
    }
    setLoadingId(null);
  };

  const handleToggleFeatured = async (id: string, currentFeatured: boolean) => {
    setLoadingId(id);
    const res = await toggleFeaturedAction(id, currentFeatured);
    if (res.success && typeof res.featured === "boolean") {
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, featured: res.featured! } : p))
      );
      router.refresh();
    }
    setLoadingId(null);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    setLoadingId(id);
    const res = await deleteProjectAction(id);
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    }
    setLoadingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Category Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#13161c] p-3 rounded-lg border border-[#232936]">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-[#0d0f12] p-1 rounded-md border border-[#232936] text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              activeFilter === "all"
                ? "bg-[#f59e0b] text-black font-bold"
                : "text-[#8b9bb4] hover:text-[#f0f3f6]"
            }`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("industrial")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === "industrial"
                ? "bg-[#38bdf8] text-black font-bold"
                : "text-[#8b9bb4] hover:text-[#f0f3f6]"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Industrial ({industrialProjects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("personal")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === "personal"
                ? "bg-[#10b981] text-black font-bold"
                : "text-[#8b9bb4] hover:text-[#f0f3f6]"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Personal ({personalProjects.length})</span>
          </button>
        </div>

        {/* Search Input & Re-index Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={isReordering}
            onClick={handleAutoSequence}
            title="Re-order projects sequentially 1, 2, 3..."
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#171b24] hover:bg-[#222837] text-xs font-mono text-[#f59e0b] hover:text-[#fbbf24] border border-[#2d3748] transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            {isReordering ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Re-index</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-[#13161c] border border-[#232936] rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0d0f12] text-[#7e8eab] font-mono uppercase tracking-wider border-b border-[#232936]">
              <tr>
                <th className="py-3.5 px-4 font-semibold w-24">Order</th>
                <th className="py-3.5 px-4 font-semibold">Project</th>
                <th className="py-3.5 px-4 font-semibold">Category & Collection</th>
                <th className="py-3.5 px-4 font-semibold">Year</th>
                <th className="py-3.5 px-4 font-semibold">Featured</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d232f] text-[#cbd5e1]">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#64748b]">
                    No projects found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p, idx) => {
                  const isInd = isIndustrial(p);
                  return (
                    <tr key={p.id} className="hover:bg-[#171b24] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-mono">
                          <span className="w-6 h-6 rounded bg-[#0d0f12] border border-[#232936] text-[#f59e0b] font-bold flex items-center justify-center text-xs">
                            {idx + 1}
                          </span>
                          {activeFilter === "all" && !searchQuery && (
                            <div className="flex flex-col">
                              <button
                                type="button"
                                onClick={() => handleMove(idx, "up")}
                                disabled={idx === 0 || isReordering}
                                title="Move Up"
                                className="p-0.5 rounded text-[#64748b] hover:text-[#f0f3f6] hover:bg-[#202634] disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMove(idx, "down")}
                                disabled={idx === projects.length - 1 || isReordering}
                                title="Move Down"
                                className="p-0.5 rounded text-[#64748b] hover:text-[#f0f3f6] hover:bg-[#202634] disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {p.coverImageUrl ? (
                            <img
                              src={formatImageUrl(p.coverImageUrl)}
                              alt=""
                              className="w-10 h-8 rounded object-cover border border-[#232936] shrink-0 bg-[#0d0f12]"
                            />
                          ) : (
                            <div className="w-10 h-8 rounded bg-[#0d0f12] border border-[#232936] flex items-center justify-center text-[#64748b] shrink-0">
                              <ImageIcon className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-[#f0f3f6] hover:text-[#f59e0b] truncate max-w-xs sm:max-w-md">
                              <Link href={`/admin/projects/${p.id}/edit`}>
                                {p.title}
                              </Link>
                            </div>
                            <div className="text-[11px] font-mono text-[#64748b] truncate max-w-xs flex items-center gap-2">
                              <span>/{p.slug}</span>
                              {p.liveUrl && (
                                <span className="text-emerald-400 font-medium">● Live</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              !isInd
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {p.category}
                          </span>
                          <span className="text-[10px] text-[#8b9bb4] font-mono">
                            {isInd ? "🏭 Industrial" : "🌐 Personal"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-[#8b9bb4]">
                        {p.year || "—"}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(p.id, p.featured)}
                          disabled={loadingId === p.id}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            p.featured
                              ? "text-[#f59e0b] hover:text-[#fbbf24] bg-[#f59e0b]/10"
                              : "text-[#4a5568] hover:text-[#8b9bb4]"
                          }`}
                          title={p.featured ? "Featured on Home" : "Not Featured"}
                        >
                          {p.featured ? (
                            <Star className="w-4 h-4 fill-[#f59e0b]" />
                          ) : (
                            <StarOff className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(p.id, p.status)}
                          disabled={loadingId === p.id}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                            p.status === "published"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20"
                          }`}
                        >
                          {p.status === "published" ? (
                            <>
                              <Globe className="w-3 h-3" />
                              <span>Live</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/projects/${p.slug}`}
                            target="_blank"
                            title="Preview Public Page"
                            className="p-1.5 rounded hover:bg-[#202634] text-[#8b9bb4] hover:text-[#f0f3f6] transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            href={`/admin/projects/${p.id}/edit`}
                            title="Edit Project"
                            className="p-1.5 rounded hover:bg-[#202634] text-[#8b9bb4] hover:text-[#f59e0b] transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.title)}
                            disabled={loadingId === p.id}
                            title="Delete Project"
                            className="p-1.5 rounded hover:bg-rose-500/10 text-[#8b9bb4] hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
