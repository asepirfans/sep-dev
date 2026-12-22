import { ContactForm } from "@/components/admin/ContactForm";
import { requireAdmin } from "@/lib/auth/admin";
import { getSiteProfile } from "@/lib/queries/projects";

export const revalidate = 0;

export default async function AdminContactPage() {
  await requireAdmin();

  return <ContactForm profile={await getSiteProfile({ strict: true })} />;
}
