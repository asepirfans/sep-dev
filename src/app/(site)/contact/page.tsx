import type { Metadata } from "next";
import { getSiteProfile } from "@/lib/queries/projects";
import { ContactLinks } from "@/components/site/ContactLinks";
import { PageHeader } from "@/components/site/PageHeader";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, WhatsApp, LinkedIn and GitHub for Asep Irfan Setiawan.",
};

export default async function ContactPage() {
  const profile = await getSiteProfile();

  return (
    <>
      <PageHeader title="Contact">
        <p>{profile.availability}</p>
      </PageHeader>
      <div className="wrap py-16 sm:py-24">
        <ContactLinks profile={profile} />
      </div>
    </>
  );
}
