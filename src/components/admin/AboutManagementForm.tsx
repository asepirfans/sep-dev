"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { updateAboutAndExperiencesAction, uploadResumeAction } from "@/lib/actions/about";
import { createTechnologyAction, deleteTechnologyAction } from "@/lib/actions/technologies";
import { Technology } from "@/db/schema";
import {
  Save,
  FileText,
  Briefcase,
  User,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Upload,
  Loader2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Terminal,
  Sparkles,
  X,
} from "lucide-react";

interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  points: string[];
}

interface AboutManagementFormProps {
  initialProfile: any;
  initialExperiences: ExperienceItem[];
  initialTechnologies?: Technology[];
}

export function AboutManagementForm({
  initialProfile,
  initialExperiences,
  initialTechnologies = [],
}: AboutManagementFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"experiences" | "cv" | "profile" | "skills">("experiences");
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const resumeFileInputRef = useRef<HTMLInputElement>(null);

  // Technologies / Skills State
  const [techList, setTechList] = useState<Technology[]>(initialTechnologies);
  const [showAddTechModal, setShowAddTechModal] = useState(false);
  const [newTechName, setNewTechName] = useState("");
  const [newTechCategory, setNewTechCategory] = useState("Software & AI");
  const [creatingTech, setCreatingTech] = useState(false);
  const [deletingTechId, setDeletingTechId] = useState<string | null>(null);

  // Profile Form State
  const [profile, setProfile] = useState({
    name: initialProfile?.name || "Asep Irfan Setiawan",
    title: initialProfile?.title || "Software & Automation Engineer",
    currentRole: initialProfile?.currentRole || "Software & Automation Engineer",
    currentCompany: initialProfile?.currentCompany || "PT Samjin Indonesia",
    bio: initialProfile?.bio || "",
    philosophy: initialProfile?.philosophy || "",
    resumeUrl: initialProfile?.resumeUrl || "/CV_Asep_Irfan_Setiawan.pdf",
    educationSchool: initialProfile?.educationSchool || "Politeknik Manufaktur Bandung",
    educationDetail:
      initialProfile?.educationDetail ||
      "B.Eng. in Automation Engineering — GPA 3.62 / 4.00 (Cum Laude)",
    educationThesis:
      initialProfile?.educationThesis ||
      "Design of an IoT-Based Tomato Plant Disease Monitoring and Early Detection System with Android Application.",
    certificationsText: Array.isArray(initialProfile?.certifications)
      ? initialProfile.certifications.join("\n")
      : "",
  });

  // Experiences List State
  const [experiences, setExperiences] = useState<ExperienceItem[]>(
    initialExperiences.map((e, idx) => ({
      id: e.id || `exp-${idx}-${Date.now()}`,
      period: e.period || "",
      role: e.role || "",
      company: e.company || "",
      location: e.location || "",
      points: Array.isArray(e.points) ? e.points : [e.points || ""],
    }))
  );

  // Reorder Experience Up/Down
  const handleMoveExperience = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === experiences.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...experiences];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setExperiences(reordered);
  };

  // Add New Experience
  const handleAddExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      period: "2024 – Present",
      role: "Software & Automation Engineer",
      company: "Company Name",
      location: "City, Country",
      points: [
        "Key responsibility or engineering accomplishment...",
        "Technologies and systems built or maintained...",
      ],
    };
    setExperiences([newExp, ...experiences]);
  };

  // Delete Experience
  const handleDeleteExperience = (index: number) => {
    if (window.confirm("Are you sure you want to delete this experience?")) {
      setExperiences(experiences.filter((_, i) => i !== index));
    }
  };

  // Update Experience Field
  const handleUpdateExperience = (index: number, field: keyof ExperienceItem, value: any) => {
    const updated = [...experiences];
    updated[index] = { ...updated[index], [field]: value };
    setExperiences(updated);
  };

  // Update Experience Points (multi-line string to array)
  const handleUpdatePointsText = (index: number, text: string) => {
    const lines = text.split("\n");
    handleUpdateExperience(index, "points", lines);
  };

  // Create New Technology
  const handleCreateNewTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;
    setCreatingTech(true);
    setMessage(null);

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
        setNewTechName("");
        setShowAddTechModal(false);
        setMessage({
          type: "success",
          text: `✅ Technology "${created.name}" created successfully and added to skills matrix!`,
        });
        router.refresh();
      } else {
        setMessage({
          type: "error",
          text: res.error || "Failed to create technology.",
        });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Error creating tech." });
    } finally {
      setCreatingTech(false);
    }
  };

  // Delete Technology
  const handleDeleteTech = async (techId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the tech stack matrix?`)) return;

    setDeletingTechId(techId);
    try {
      const res = await deleteTechnologyAction(techId);
      if (res.success) {
        setTechList((prev) => prev.filter((t) => t.id !== techId));
        setMessage({
          type: "success",
          text: `✅ "${name}" removed from tech stack.`,
        });
        router.refresh();
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to delete technology." });
    } finally {
      setDeletingTechId(null);
    }
  };

  // Upload Resume File
  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingResume(true);
    setMessage(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadResumeAction(fd);

      if (res.success && res.url) {
        setProfile((prev) => ({ ...prev, resumeUrl: res.url }));
        setMessage({
          type: "success",
          text: "✅ New CV uploaded successfully to Supabase Storage and saved!",
        });
        router.refresh();
      } else {
        setMessage({
          type: "error",
          text: res.error || "Failed to upload CV file.",
        });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Upload error." });
    } finally {
      setUploadingResume(false);
      if (resumeFileInputRef.current) resumeFileInputRef.current.value = "";
    }
  };

  // Save All Changes
  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const certificationsArray = profile.certificationsText
      .split("\n")
      .map((s: string) => s.trim())
      .filter(Boolean);

    const profilePayload = {
      ...profile,
      certifications: certificationsArray,
    };

    // Clean up empty bullet points in experiences
    const cleanedExperiences = experiences.map((exp) => ({
      ...exp,
      points: exp.points.map((p: string) => p.trim()).filter(Boolean),
    }));

    try {
      const res = await updateAboutAndExperiencesAction({
        profile: profilePayload,
        experiences: cleanedExperiences,
      });

      if (res.success) {
        setMessage({
          type: "success",
          text: "✅ All About & Experience data saved and published successfully!",
        });
        router.refresh();
      } else {
        setMessage({
          type: "error",
          text: res.error || "Failed to save changes.",
        });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Save error." });
    } finally {
      setSaving(false);
    }
  };

  // Group technologies by category
  const categories = Array.from(new Set(techList.map((t) => t.category || "General")));

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1d232f]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f0f3f6]">
            About & Experience Management
          </h1>
          <p className="text-xs font-mono text-[#8b9bb4]">
            Manage work history, upload your latest CV/Resume, and update profile credentials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/about"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#171b24] hover:bg-[#202634] text-xs font-mono text-[#cbd5e1] border border-[#2d3748] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span>View Public /about</span>
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving Changes..." : "Save All Changes"}</span>
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {message && (
        <div
          className={`p-4 rounded-lg text-xs font-mono flex items-center gap-2.5 ${
            message.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
              : "bg-red-500/10 border border-red-500/30 text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <FileText className="w-4 h-4 shrink-0 text-red-400" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#232936] gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("experiences")}
          className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "experiences"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>1. Professional Experience ({experiences.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cv")}
          className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "cv"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>2. CV / Resume Storage</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "profile"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>3. Bio, Philosophy & Education</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("skills")}
          className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "skills"
              ? "border-[#f59e0b] text-[#f59e0b] font-semibold"
              : "border-transparent text-[#8b9bb4] hover:text-[#cbd5e1]"
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>4. Tech Stack & Skills ({techList.length})</span>
        </button>
      </div>

      {/* Tab 1: Professional Experience Manager */}
      {activeTab === "experiences" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-[#8b9bb4]">
              Add, edit, and reorder your career work history. Changes will appear immediately on the <strong>/about</strong> page.
            </p>
            <button
              type="button"
              onClick={handleAddExperience}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs font-mono transition-colors cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Position</span>
            </button>
          </div>

          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <div
                key={exp.id}
                className="bg-[#13161c] border border-[#232936] rounded-lg p-5 space-y-4 shadow-md hover:border-[#2d3748] transition-colors"
              >
                {/* Card Top Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1d232f]">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-[#0d0f12] border border-[#232936] text-[#f59e0b] font-mono font-bold flex items-center justify-center text-xs">
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-sm text-[#f0f3f6]">
                      {exp.role || "Untitled Role"}
                    </span>
                    <span className="text-xs font-mono text-[#64748b]">
                      at {exp.company || "Company"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveExperience(idx, "up")}
                      disabled={idx === 0}
                      title="Move Up"
                      className="p-1 rounded text-[#8b9bb4] hover:text-[#f0f3f6] hover:bg-[#1f2430] disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveExperience(idx, "down")}
                      disabled={idx === experiences.length - 1}
                      title="Move Down"
                      className="p-1 rounded text-[#8b9bb4] hover:text-[#f0f3f6] hover:bg-[#1f2430] disabled:opacity-20 cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExperience(idx)}
                      title="Delete Experience"
                      className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                      Job / Role Title *
                    </label>
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => handleUpdateExperience(idx, "role", e.target.value)}
                      required
                      placeholder="e.g. Automation & Software Engineer"
                      className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                      Company / Organization *
                    </label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => handleUpdateExperience(idx, "company", e.target.value)}
                      required
                      placeholder="e.g. PT Samjin Indonesia"
                      className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                      Work Period *
                    </label>
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) => handleUpdateExperience(idx, "period", e.target.value)}
                      required
                      placeholder="e.g. Oct 2024 – Present"
                      className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) => handleUpdateExperience(idx, "location", e.target.value)}
                      placeholder="e.g. Bekasi / Cikarang, Indonesia"
                      className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bullet Points */}
                <div>
                  <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                    Key Achievements & Bullet Points (<strong>1 point per line</strong>)
                  </label>
                  <textarea
                    rows={4}
                    value={exp.points.join("\n")}
                    onChange={(e) => handleUpdatePointsText(idx, e.target.value)}
                    placeholder="Built and deployed OCR LCD inspection system...&#10;Engineered YOLOv8 deep learning defect detection...&#10;Awarded Best Employee 2025..."
                    className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: CV / Resume Storage Uploader */}
      {activeTab === "cv" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-[#f0f3f6] mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#f59e0b]" />
              <span>Curriculum Vitae / Resume PDF Storage</span>
            </h2>
            <p className="text-xs font-mono text-[#8b9bb4]">
              Upload your updated CV directly to Supabase Storage (<code>assets</code> bucket). Visitors clicking the "Download Full Resume" button on your site will automatically receive this file.
            </p>
          </div>

          <div className="p-6 border-2 border-dashed border-[#2d3748] rounded-xl bg-[#0d0f12] text-center space-y-4 max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#171b24] border border-[#232936] flex items-center justify-center text-[#f59e0b]">
              <FileText className="w-6 h-6" />
            </div>

            <div>
              <div className="font-semibold text-sm text-[#f0f3f6]">
                Upload New Resume / CV (PDF)
              </div>
              <div className="text-xs text-[#64748b] mt-1 font-mono">
                Supports PDF documents up to 50 MB
              </div>
            </div>

            <input
              type="file"
              ref={resumeFileInputRef}
              onChange={handleResumeFileUpload}
              accept="application/pdf"
              className="hidden"
            />

            <div>
              <button
                type="button"
                disabled={uploadingResume}
                onClick={() => resumeFileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs font-mono transition-colors disabled:opacity-50 cursor-pointer shadow-md"
              >
                {uploadingResume ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading CV to Supabase...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Choose PDF File & Upload to Storage</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Current Active Resume Link */}
          <div className="pt-4 border-t border-[#232936] space-y-2">
            <label className="block text-xs font-mono text-[#cbd5e1]">
              Active CV / Resume URL
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={profile.resumeUrl}
                onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
                className="flex-1 px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                placeholder="https://weqnhbkrhwqbbcziyahx.supabase.co/storage/v1/object/public/assets/resumes/..."
              />
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#171b24] hover:bg-[#202634] text-xs font-mono text-[#cbd5e1] border border-[#2d3748] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>Preview CV</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Bio, Philosophy & Education */}
      {activeTab === "profile" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
                Current Role / Headline
              </label>
              <input
                type="text"
                value={profile.currentRole}
                onChange={(e) => setProfile({ ...profile, currentRole: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
              About Bio (Introduction Story)
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
              Engineering Philosophy
            </label>
            <textarea
              rows={3}
              value={profile.philosophy}
              onChange={(e) => setProfile({ ...profile, philosophy: e.target.value })}
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none leading-relaxed"
            />
          </div>

          {/* Education & Honors */}
          <div className="pt-4 border-t border-[#232936] space-y-4">
            <h3 className="text-sm font-bold text-[#f0f3f6] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#f59e0b]" />
              <span>Education & Thesis Details</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={profile.educationSchool}
                  onChange={(e) => setProfile({ ...profile, educationSchool: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#cbd5e1] mb-1">
                  Degree & GPA / Honors
                </label>
                <input
                  type="text"
                  value={profile.educationDetail}
                  onChange={(e) => setProfile({ ...profile, educationDetail: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#cbd5e1] mb-1">Thesis Title</label>
              <input
                type="text"
                value={profile.educationThesis}
                onChange={(e) => setProfile({ ...profile, educationThesis: e.target.value })}
                className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#232936]">
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">
              Professional Certifications (<strong>1 per line</strong>)
            </label>
            <textarea
              rows={3}
              value={profile.certificationsText}
              onChange={(e) => setProfile({ ...profile, certificationsText: e.target.value })}
              className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Technical Skills & Tech Stack Manager */}
      {activeTab === "skills" && (
        <div className="bg-[#13161c] border border-[#232936] rounded-lg p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#232936]">
            <div>
              <h2 className="text-sm font-bold text-[#f0f3f6] flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#f59e0b]" />
                <span>Technical Skills & Tools Matrix ({techList.length})</span>
              </h2>
              <p className="text-xs font-mono text-[#8b9bb4] mt-0.5">
                Add, manage, or remove tools displayed in the Skills Matrix on your <strong>/about</strong> page and available in project case studies.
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

          {/* Add New Tech Form Box */}
          {showAddTechModal && (
            <div className="p-4 rounded-lg bg-[#0d0f12] border border-[#f59e0b]/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#f59e0b] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Register New Tool / Technology</span>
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
                    Technology Name *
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
                  <span>Register Technology</span>
                </button>
              </div>
            </div>
          )}

          {/* Grouped Skills Matrix View */}
          <div className="space-y-6">
            {categories.map((cat) => {
              const catTechs = techList.filter((t) => (t.category || "General") === cat);
              return (
                <div key={cat} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#f59e0b] font-bold">
                      {cat} ({catTechs.length})
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {catTechs.map((tech) => (
                      <div
                        key={tech.id}
                        className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0d0f12] hover:bg-[#171b24] text-xs font-mono text-[#cbd5e1] hover:text-[#f0f3f6] border border-[#232936] transition-colors shadow-sm"
                      >
                        <span>{tech.name}</span>
                        <button
                          type="button"
                          disabled={deletingTechId === tech.id}
                          onClick={() => handleDeleteTech(tech.id, tech.name)}
                          title={`Delete ${tech.name}`}
                          className="text-[#64748b] hover:text-red-400 transition-colors p-0.5 rounded ml-1 cursor-pointer"
                        >
                          {deletingTechId === tech.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <X className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </form>
  );
}
