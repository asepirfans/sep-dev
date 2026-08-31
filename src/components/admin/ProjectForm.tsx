"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createProjectAction, updateProjectAction } from "@/lib/actions/projects";
import { uploadProjectImageAction } from "@/lib/actions/upload";
import { createTechnologyAction } from "@/lib/actions/technologies";
import { ProjectFormData } from "@/lib/validations/project";
import { Technology } from "@/db/schema";
import {
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Upload,
  Loader2,
  Plus,
  X,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { formatImageUrl } from "@/lib/utils/image";

interface ProjectFormProps {
  initialData?: any;
  technologies: Technology[];
  isEdit?: boolean;
}

export function ProjectForm({ initialData, technologies, isEdit = false }: ProjectFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"basic" | "story" | "tech" | "links">("basic");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Technology List State
  const [techList, setTechList] = useState<Technology[]>(technologies);
  const [showAddTechModal, setShowAddTechModal] = useState(false);
  const [newTechName, setNewTechName] = useState("");
  const [newTechCategory, setNewTechCategory] = useState("Software & AI");
  const [creatingTech, setCreatingTech] = useState(false);

  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<ProjectFormData>({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    excerpt: initialData?.excerpt || "",
    overview: initialData?.overview || "",
    problem: initialData?.problem || "",
    goals: initialData?.goals || "",
    responsibilities: initialData?.responsibilities || "",
    architecture: initialData?.architecture || "",
    engineeringDecisions: initialData?.engineeringDecisions || "",
    challenges: initialData?.challenges || "",
    solution: initialData?.solution || "",
    automationDetails: initialData?.automationDetails || "",
    performance: initialData?.performance || "",
    outcome: initialData?.outcome || "",
    lessonsLearned: initialData?.lessonsLearned || "",
    category: initialData?.category || "AI",
    role: initialData?.role || "Automation & Software Engineer",
    year: initialData?.year || new Date().getFullYear(),
    status: initialData?.status || "draft",
    featured: initialData?.featured || false,
    displayOrder: initialData?.displayOrder || 0,
    coverImageUrl: initialData?.coverImageUrl || "",
    liveUrl: initialData?.liveUrl || "",
    repositoryUrl: initialData?.repositoryUrl || "",
    technologyIds: initialData?.technologies?.map((t: any) => t.id) || [],
    galleryImages: initialData?.galleryImages || [],
  });

  const [galleryImagesText, setGalleryImagesText] = useState(
    initialData?.media
      ?.filter((m: any) => m.url && m.url !== initialData?.coverImageUrl)
      ?.map((m: any) => m.url)
      ?.join("\n") || ""
  );

  const handleSlugAutoGenerate = () => {
    if (!formData.title) return;
    const generated = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setFormData((prev) => ({ ...prev, slug: generated }));
  };

  const handleTechToggle = (techId: string) => {
    setFormData((prev) => {
      const exists = prev.technologyIds.includes(techId);
      const nextIds = exists
        ? prev.technologyIds.filter((id) => id !== techId)
        : [...prev.technologyIds, techId];
      return { ...prev, technologyIds: nextIds };
    });
  };

  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadProjectImageAction(fd);
      if (res.success && res.url) {
        setFormData((prev) => ({ ...prev, coverImageUrl: res.url }));
      } else {
        setError(res.error || "Failed to upload image to Supabase Storage.");
      }
    } catch (err: any) {
      setError(err.message || "Upload error.");
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) coverFileInputRef.current.value = "";
    }
  };

  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    setError(null);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const fd = new FormData();
        fd.append("file", files[i]);
        const res = await uploadProjectImageAction(fd);
        if (res.success && res.url) {
          newUrls.push(res.url);
        } else if (res.error) {
          setError(res.error);
        }
      }
      if (newUrls.length > 0) {
        setGalleryImagesText((prev: string) =>
          prev ? `${prev}\n${newUrls.join("\n")}` : newUrls.join("\n")
        );
      }
    } catch (err: any) {
      setError(err.message || "Upload error.");
    } finally {
      setUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = "";
    }
  };

  const handleCreateNewTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;
    setCreatingTech(true);
    setError(null);
    try {
      const res = await createTechnologyAction({
        name: newTechName.trim(),
        category: newTechCategory,
      });

      if (res.success && res.technology) {
        const created = res.technology;
        if (!techList.some((t) => t.id === created.id)) {
          setTechList((prev) => [...prev, created]);
        }
        if (!formData.technologyIds.includes(created.id)) {
          setFormData((prev) => ({
            ...prev,
            technologyIds: [...prev.technologyIds, created.id],
          }));
        }
        setNewTechName("");
        setShowAddTechModal(false);
      } else {
        setError(res.error || "Failed to create technology.");
      }
    } catch (err: any) {
      setError(err.message || "Error creating technology.");
    } finally {
      setCreatingTech(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      ...formData,
      galleryImages: galleryImagesText
        ? galleryImagesText
          .split("\n")
          .map((s: string) => formatImageUrl(s.trim()))
          .filter(Boolean)
        : [],
    };

    try {
      let res;
      if (isEdit && initialData?.id) {
        res = await updateProjectAction(initialData.id, payload as any);
      } else {
        res = await createProjectAction(payload as any);
      }

      if (res.success) {
        router.push("/admin/projects");
        router.refresh();
      } else {
        setError(res.error || "An error occurred saving the project.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit form.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1d232f]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="p-2 rounded-md bg-[#13161c] border border-[#232936] text-[#8b9bb4] hover:text-[#f0f3f6] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f0f3f6]">
              {isEdit ? `Edit: ${initialData?.title}` : "New Case Study"}
            </h1>
            <p className="text-xs font-mono text-[#8b9bb4]">
              {isEdit ? "Update technical case study details" : "Draft a new engineering project"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? "Saving..." : isEdit ? "Update Project" : "Save Project"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block text-red-300">Validation Notice:</span>
            <div className="whitespace-pre-line font-mono text-[11px] leading-relaxed">{error}</div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#232936] gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("basic")}
          className={`px-4 py-2 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${activeTab === "basic"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
            }`}
        >
          1. Basic Information
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("story")}
          className={`px-4 py-2 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${activeTab === "story"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
            }`}
        >
          2. Case Study Story (Concise)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("tech")}
          className={`px-4 py-2 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${activeTab === "tech"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
            }`}
        >
          3. Tech Stack ({formData.technologyIds.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("links")}
          className={`px-4 py-2 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${activeTab === "links"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
            }`}
        >
          4. Media & Links
        </button>
      </div>

      {/* Tab 1: Basic Information */}
      {activeTab === "basic" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                placeholder="e.g. Automated Escape Detection: Industrial OCR"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono text-[#cbd5e1]">Slug (URL) *</label>
                <button
                  type="button"
                  onClick={handleSlugAutoGenerate}
                  className="text-[11px] font-mono text-[#f59e0b] hover:underline"
                >
                  Generate from title
                </button>
              </div>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                required
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="automated-escape-detection-ocr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
              Summary Excerpt (1-2 Sentence Overview) *
            </label>
            <textarea
              rows={2}
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              required
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
              placeholder="Real-time OCR inspection system verifying remote control LCD parameters on production lines, reducing defect escapes to 0–1."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
                className="w-full px-3 py-2.5 bg-[#0d0f12] border border-[#232936] rounded-md text-xs sm:text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              >
                <option value="PLC">PLC</option>
                <option value="AI">AI & Vision</option>
                <option value="IOT">IoT</option>
                <option value="WEB_INDUSTRIAL">Web Industrial</option>
                <option value="WEB_PERSONAL">Web Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Engineering Role</label>
              <input
                type="text"
                value={formData.role || ""}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                placeholder="e.g. Automation & Software Engineer"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Year</label>
              <input
                type="number"
                value={formData.year || ""}
                onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) || null })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="2024"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#1d232f]">
            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Publish Status *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              >
                <option value="draft">Draft (Hidden)</option>
                <option value="published">Published (Visible on site)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Display Order</label>
              <input
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="0"
              />
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 text-xs font-mono text-[#cbd5e1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 rounded bg-[#0d0f12] border-[#232936] text-[#f59e0b] focus:ring-0"
                />
                <span>Feature on Homepage</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Case Study Story (Concise, High-Impact) */}
      {activeTab === "story" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div className="p-3.5 rounded bg-[#171b24] border border-[#2d3748] text-xs text-[#94a3b8]">
            <span className="text-[#f59e0b] font-semibold">💡 Best Practice:</span> Keep each section concise and punchy using Markdown bullet lists and technical specifics.
          </div>

          {/* 1. Context & Problem */}
          <div>
            <label className="block text-xs font-mono text-[#f59e0b] font-semibold mb-1.5">
              1. Context & Problem Statement *
            </label>
            <textarea
              rows={4}
              value={formData.overview}
              onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
              required
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              placeholder="Example: On the production line, remote control LCD parameter strings were manually inspected by operators. Eye fatigue caused defect escapes. This automated system was engineered to verify LCD text under 450ms."
            />
          </div>

          {/* 2. Architecture & Workflow */}
          <div>
            <label className="block text-xs font-mono text-[#f59e0b] font-semibold mb-1.5">
              2. System Architecture & Workflow (Markdown / ASCII Diagram)
            </label>
            <textarea
              rows={5}
              value={formData.architecture || ""}
              onChange={(e) => setFormData({ ...formData, architecture: e.target.value })}
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              placeholder={`Example flow:\n\`\`\`\n[Jig Sensor] -> [Industrial USB3 Camera] -> [Python OCR Node] -> [Modbus] -> [PLC Reject Arm]\n\`\`\``}
            />
          </div>

          {/* 3. Technical Highlights & Automation */}
          <div>
            <label className="block text-xs font-mono text-[#f59e0b] font-semibold mb-1.5">
              3. Technical Highlights & Automation (Bullet Points)
            </label>
            <textarea
              rows={4}
              value={formData.automationDetails || formData.engineeringDecisions || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  automationDetails: e.target.value,
                  engineeringDecisions: e.target.value,
                })
              }
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              placeholder="• Edge Inference: Offline processing on factory IPC (<250ms latency).&#10;• Sensor Trigger: Diffuse photoelectric sensor verifies part seating before camera strobe fires.&#10;• Fail-Safe: If string recipe mismatches, Modbus trigger actuates pneumatic cylinder within 50ms."
            />
          </div>

          {/* 4. Measurable Results & Impact */}
          <div>
            <label className="block text-xs font-mono text-[#f59e0b] font-semibold mb-1.5">
              4. Measurable Results & Impact (Metrics)
            </label>
            <textarea
              rows={3}
              value={formData.outcome || ""}
              onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              placeholder="• Defect escapes reduced from multiple weekly incidents to 0–1.&#10;• Total inspection cycle time: 420ms.&#10;• Awarded Best Employee 2025 (Digitalization & Automation)."
            />
          </div>

          {/* Optional Toggle for Extra Fields */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8b9bb4] hover:text-[#f59e0b] transition-colors"
            >
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showAdvanced ? "Hide Optional Extra Fields" : "Show Optional Extra Fields (Challenges / Retrospective)"}</span>
            </button>

            {showAdvanced && (
              <div className="mt-4 p-4 rounded-lg bg-[#0d0f12] border border-[#232936] space-y-4">
                <div>
                  <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                    Technical Challenges
                  </label>
                  <textarea
                    rows={2}
                    value={formData.challenges || ""}
                    onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                    className="w-full px-3 py-1.5 bg-[#13161c] border border-[#232936] rounded text-xs font-mono text-[#cbd5e1]"
                    placeholder="Ambient lighting reflections, RS485 noise..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                    Engineering Retrospective & Lessons Learned
                  </label>
                  <textarea
                    rows={2}
                    value={formData.lessonsLearned || ""}
                    onChange={(e) => setFormData({ ...formData, lessonsLearned: e.target.value })}
                    className="w-full px-3 py-1.5 bg-[#13161c] border border-[#232936] rounded text-xs font-mono text-[#cbd5e1]"
                    placeholder="Key takeaways from production deployment..."
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Technology Selection */}
      {activeTab === "tech" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#232936]">
            <div>
              <h2 className="text-sm font-bold text-[#f0f3f6] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                <span>Technologies & Engineering Tools ({formData.technologyIds.length} Selected)</span>
              </h2>
              <p className="text-xs font-mono text-[#8b9bb4] mt-0.5">
                Select tools used in this case study, or add new ones to your tech stack.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddTechModal(!showAddTechModal)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs font-mono transition-colors shadow-sm cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Tech Stack</span>
            </button>
          </div>

          {/* Inline Add New Tech Modal / Box */}
          {showAddTechModal && (
            <div className="p-4 rounded-lg bg-[#0d0f12] border border-[#f59e0b]/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#f59e0b] flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create & Register New Technology</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddTechModal(false)}
                  className="p-1 rounded text-[#8b9bb4] hover:text-[#f0f3f6] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-[#cbd5e1] mb-1">
                    Technology / Tool Name *
                  </label>
                  <input
                    type="text"
                    value={newTechName}
                    onChange={(e) => setNewTechName(e.target.value)}
                    placeholder="e.g. Modbus TCP, React Native, PLC Omron, FastAPI..."
                    className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#cbd5e1] mb-1">
                    Category *
                  </label>
                  <select
                    value={newTechCategory}
                    onChange={(e) => setNewTechCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                  >
                    <option value="Automation & Hardware">Automation & Hardware</option>
                    <option value="Software & AI">Software & AI</option>
                    <option value="Databases & Cloud">Databases & Cloud</option>
                    <option value="Industrial IoT & Protocols">Industrial IoT & Protocols</option>
                    <option value="Web & Frontend">Web & Frontend</option>
                    <option value="Languages & Frameworks">Languages & Frameworks</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddTechModal(false)}
                  className="px-3 py-1.5 rounded text-xs font-mono text-[#8b9bb4] hover:text-[#f0f3f6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={creatingTech || !newTechName.trim()}
                  onClick={handleCreateNewTech}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs font-mono transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {creatingTech ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Save & Select</span>
                </button>
              </div>
            </div>
          )}

          {/* Tech Badges List */}
          <div className="flex flex-wrap gap-2 pt-1">
            {techList.map((tech) => {
              const selected = formData.technologyIds.includes(tech.id);
              return (
                <button
                  type="button"
                  key={tech.id}
                  onClick={() => handleTechToggle(tech.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${selected
                      ? "bg-[#f59e0b] text-black font-semibold shadow-md scale-105"
                      : "bg-[#171b24] text-[#94a3b8] hover:text-[#f0f3f6] hover:bg-[#1f2430] border border-[#232936]"
                    }`}
                >
                  {selected && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{tech.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Media & External Links */}
      {activeTab === "links" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          {/* Cover Image Section */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-mono text-[#cbd5e1] font-semibold">
                1. Project Cover Image
              </label>

              {/* Direct File Upload to Supabase Storage */}
              <div>
                <input
                  type="file"
                  ref={coverFileInputRef}
                  onChange={handleCoverFileUpload}
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#171b24] hover:bg-[#202634] text-[#f59e0b] hover:text-[#fbbf24] border border-[#2d3748] text-xs font-mono transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {uploadingCover ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading to Supabase...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload from Device (Supabase Storage)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={formData.coverImageUrl || ""}
                onChange={(e) => {
                  const raw = e.target.value;
                  const converted = formatImageUrl(raw);
                  setFormData({ ...formData, coverImageUrl: converted });
                }}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="Paste direct URL, Supabase Storage link, or Google Drive link..."
              />
              <p className="text-[11px] font-mono text-[#64748b]">
                💡 You can click the <strong>Upload</strong> button above to upload directly to your Supabase Storage bucket (<code>assets</code>), or paste any external / Google Drive image link.
              </p>
            </div>

            {formData.coverImageUrl && (
              <div className="mt-4 rounded-lg border border-[#232936] overflow-hidden max-w-md bg-[#0d0f12]">
                <div className="p-2 border-b border-[#232936] flex items-center justify-between text-[11px] font-mono text-[#8b9bb4]">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#f59e0b]" />
                    Image Live Preview
                  </span>
                  <span className="text-emerald-400">Ready</span>
                </div>
                <img
                  src={formatImageUrl(formData.coverImageUrl)}
                  alt="Cover preview"
                  className="w-full h-48 object-contain bg-[#0a0c10]"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const currentSrc = target.src;
                    const idMatch = currentSrc.match(/id=([a-zA-Z0-9_-]+)/) || currentSrc.match(/\/d\/([a-zA-Z0-9_-]+)/);
                    if (idMatch && idMatch[1] && !target.dataset.triedFallback) {
                      target.dataset.triedFallback = "true";
                      target.src = `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1000`;
                      return;
                    }
                    target.style.display = "none";
                    const errEl = document.getElementById("img-preview-error");
                    if (errEl) errEl.style.display = "block";
                  }}
                  onLoad={(e) => {
                    (e.target as HTMLElement).style.display = "block";
                    const errEl = document.getElementById("img-preview-error");
                    if (errEl) errEl.style.display = "none";
                  }}
                />
                <div
                  id="img-preview-error"
                  style={{ display: "none" }}
                  className="p-4 text-xs text-amber-400 bg-amber-500/10 border-t border-amber-500/20"
                >
                  ⚠️ Image failed to load. Please verify that the image link is valid or upload directly using the button above.
                </div>
              </div>
            )}

            {/* Multi-Image Gallery & Auto-Slideshow */}
            <div className="mt-8 pt-6 border-t border-[#232936] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-mono text-[#cbd5e1] font-semibold flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5 text-[#f59e0b]" />
                    <span>2. Additional Project Gallery Images (Auto-Sliding Carousel)</span>
                  </label>
                  <span className="text-[11px] font-mono text-[#f59e0b]">
                    {galleryImagesText.split("\n").filter((s: string) => s.trim().length > 0).length} Image(s) in Gallery
                  </span>
                </div>

                {/* Upload Multiple Images to Supabase */}
                <div>
                  <input
                    type="file"
                    ref={galleryFileInputRef}
                    onChange={handleGalleryFileUpload}
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingGallery}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#171b24] hover:bg-[#202634] text-[#38bdf8] hover:text-[#7dd3fc] border border-[#2d3748] text-xs font-mono transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {uploadingGallery ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading Files...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Multiple Images</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="text-[11px] font-mono text-[#8b9bb4]">
                Upload or paste image URLs below (<strong>one URL per line</strong>). When 2 or more images exist, the project page will automatically display an auto-sliding carousel (4.5s) with touch swipe!
              </p>
              <textarea
                rows={4}
                value={galleryImagesText}
                onChange={(e) => setGalleryImagesText(e.target.value)}
                placeholder="https://weqnhbkrhwqbbcziyahx.supabase.co/storage/v1/object/public/assets/...&#10;https://drive.google.com/file/d/.../view&#10;https://..."
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none leading-relaxed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
                Live URL / Demo Link (Optional)
              </label>
              <input
                type="url"
                value={formData.liveUrl || ""}
                onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
                GitHub Repository Link (Optional)
              </label>
              <input
                type="url"
                value={formData.repositoryUrl || ""}
                onChange={(e) => setFormData({ ...formData, repositoryUrl: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="https://github.com/..."
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
