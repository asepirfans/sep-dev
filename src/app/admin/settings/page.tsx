import React from "react";
import { getSiteProfile } from "@/lib/queries/projects";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const profile = await getSiteProfile();

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[#1d232f]">
        <h1 className="text-2xl font-bold tracking-tight text-[#f0f3f6]">Site & Profile Settings</h1>
        <p className="text-xs font-mono text-[#8b9bb4]">
          Configure your personal bio, contact channels, resume link, and location.
        </p>
      </div>

      <SettingsForm initialProfile={profile} />
    </div>
  );
}
