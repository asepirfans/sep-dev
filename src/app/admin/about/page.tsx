import React from "react";
import { getSiteProfile, getSiteExperiences, getAllTechnologies } from "@/lib/queries/projects";
import { AboutManagementForm } from "@/components/admin/AboutManagementForm";

export const revalidate = 0;

export default async function AdminAboutPage() {
  const [profile, experiences, technologies] = await Promise.all([
    getSiteProfile(),
    getSiteExperiences(),
    getAllTechnologies(),
  ]);

  return (
    <AboutManagementForm
      initialProfile={profile}
      initialExperiences={experiences}
      initialTechnologies={technologies}
    />
  );
}
