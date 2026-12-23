import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteProfile } from "@/lib/queries/projects";
import { CvPages } from "@/components/site/CvPages";
import { downloadUrl } from "@/lib/utils/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "CV",
  description: "Read or download the CV of Asep Irfan Setiawan.",
};

export default async function CvPage() {
  const profile = await getSiteProfile();
  const url: string | undefined = profile.resumeUrl;
  if (!url) notFound();
  const fileName = `CV ${profile.name}.pdf`;

  return (
    <div className="min-h-svh bg-ink text-white">
      <div className="wrap pt-28 pb-20 sm:pt-32">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
          <h1 className="intro-rise text-[clamp(3rem,8vw,8rem)]">CV</h1>
          <div className="flex flex-wrap gap-3">
            <a href={downloadUrl(url, fileName)} download={fileName} className="btn btn-solid">
              Download PDF
            </a>
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
              Open PDF
            </a>
          </div>
        </div>
        <CvPages url={url} />
      </div>
    </div>
  );
}
