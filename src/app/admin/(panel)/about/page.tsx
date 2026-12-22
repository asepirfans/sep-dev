import { AboutForm } from "@/components/admin/AboutForm";
import { requireAdmin } from "@/lib/auth/admin";
import { getAllTechnologies, getSiteExperiences, getSiteProfile } from "@/lib/queries/projects";

export const revalidate = 0;

export default async function AdminAboutPage() {
  await requireAdmin();

  const [profile, experiences, technologies] = await Promise.all([
    getSiteProfile({ strict: true }),
    getSiteExperiences({ strict: true }),
    getAllTechnologies({ strict: true }),
  ]);

  return <AboutForm profile={profile} experiences={experiences} technologies={technologies} />;
}
