import type { Metadata } from "next";
import { getAllPublishedProjects } from "@/lib/queries/projects";
import { ProjectListWithFilter } from "@/components/site/ProjectListWithFilter";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Asep Irfan Setiawan in PLC automation, vision inspection, industrial IoT and factory software.",
};

export const revalidate = 3600;

export default async function ProjectsPage() {
  const projects = await getAllPublishedProjects();

  return (
    <div className="bg-ink text-white">
      <h1 className="intro-rise wrap pt-28 pb-10 text-[clamp(4rem,15vw,16rem)] leading-[0.86] tracking-[-0.06em] sm:pt-32">
        Projects
      </h1>
      <ProjectListWithFilter initialProjects={projects} />
    </div>
  );
}
