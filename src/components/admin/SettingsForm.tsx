"use client";

import React, { useState } from "react";
import { updateProfileSettingsAction } from "@/lib/actions/settings";
import { Save, CheckCircle2, AlertCircle, Briefcase, Award } from "lucide-react";

interface SettingsFormProps {
  initialProfile: any;
}

export function SettingsForm({ initialProfile }: SettingsFormProps) {
  const [profile, setProfile] = useState({
    ...initialProfile,
    certificationsText: Array.isArray(initialProfile?.certifications)
      ? initialProfile.certifications.join("\n")
      : "Certified Junior Automation Maintenance Engineer (BNSP)\nDistinction Graduate — Bangkit Academy (Google, Gojek, Tokopedia)\nCertified Electrical Maintenance Technician (BNSP)",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);

    const payload = {
      ...profile,
      certifications: profile.certificationsText
        ? profile.certificationsText
            .split("\n")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [],
    };

    const res = await updateProfileSettingsAction(payload);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } else {
      setError(res.error || "Failed to update profile settings.");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl bg-[#13161c] border border-[#232936] rounded-lg p-6 sm:p-8">
      {success && (
        <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile configuration saved and revalidated across public routes & footer!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Basic Identity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Full Name</label>
          <input
            type="text"
            value={profile.name || ""}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Professional Title</label>
          <input
            type="text"
            value={profile.title || ""}
            onChange={(e) => setProfile({ ...profile, title: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
          />
        </div>
      </div>

      {/* 2. Dynamic Career & Status Matrix (Hero Card) */}
      <div className="p-5 rounded-lg bg-[#0d0f12] border border-[#232936] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#232936] text-xs font-mono text-[#f59e0b] font-semibold">
          <Briefcase className="w-4 h-4" />
          <span>Dynamic Career Status (Terminal Widget on Homepage)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Current Role Name</label>
            <input
              type="text"
              value={profile.currentRole || ""}
              onChange={(e) => setProfile({ ...profile, currentRole: e.target.value })}
              placeholder="e.g. Software & Automation Engineer"
              className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Current Company / Organization</label>
            <input
              type="text"
              value={profile.currentCompany || ""}
              onChange={(e) => setProfile({ ...profile, currentCompany: e.target.value })}
              placeholder="e.g. PT Samjin Indonesia (2024 – Present)"
              className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Core Specialization</label>
            <input
              type="text"
              value={profile.specialization || ""}
              onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
              placeholder="e.g. PLC, Vision AI & Industrial IoT"
              className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Years of Experience (Leave empty for auto-calculate)</label>
            <input
              type="text"
              value={profile.experienceYears || ""}
              onChange={(e) => setProfile({ ...profile, experienceYears: e.target.value })}
              placeholder="Auto calculated e.g. 2+ Yrs"
              className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Hero Introduction Bio</label>
        <textarea
          rows={3}
          value={profile.bio || ""}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none leading-relaxed"
        />
      </div>

      {/* 3. Honors & Certifications (Dynamic List) */}
      <div className="p-5 rounded-lg bg-[#0d0f12] border border-[#232936] space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-[#232936] text-xs font-mono text-[#f59e0b] font-semibold">
          <Award className="w-4 h-4" />
          <span>Honors & Professional Certifications (Displayed in Footer & About)</span>
        </div>
        <p className="text-[11px] font-mono text-[#7e8eab]">
          Enter each award, honor, or certification on a new line:
        </p>
        <textarea
          rows={4}
          value={profile.certificationsText || ""}
          onChange={(e) => setProfile({ ...profile, certificationsText: e.target.value })}
          placeholder="Certified Junior Automation Maintenance Engineer (BNSP)&#10;Distinction Graduate — Bangkit Academy (Google, Gojek, Tokopedia)&#10;Certified Electrical Maintenance Technician (BNSP)"
          className="w-full px-3 py-2 bg-[#13161c] border border-[#232936] rounded-md text-xs text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Contact Email</label>
          <input
            type="email"
            value={profile.email || ""}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Phone / WhatsApp</label>
          <input
            type="text"
            value={profile.phone || ""}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">LinkedIn Profile URL</label>
          <input
            type="url"
            value={profile.linkedin || ""}
            onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">GitHub Profile URL</label>
          <input
            type="url"
            value={profile.github || ""}
            onChange={(e) => setProfile({ ...profile, github: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Location</label>
          <input
            type="text"
            value={profile.location || ""}
            onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] focus:border-[#f59e0b] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#cbd5e1] mb-1.5">Resume File URL</label>
          <input
            type="text"
            value={profile.resumeUrl || ""}
            onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
            className="w-full px-3 py-2 bg-[#0d0f12] border border-[#232936] rounded-md text-sm text-[#f0f3f6] font-mono focus:border-[#f59e0b] focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#1d232f]">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "Saving Settings..." : "Save Settings"}</span>
        </button>
      </div>
    </form>
  );
}
