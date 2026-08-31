import { db } from "@/db";
import { projects, technologies, projectTechnologies, projectMedia, siteSettings } from "@/db/schema";
import { eq, and, desc, asc } from "drizzle-orm";

export async function getFeaturedProjects() {
  try {
    const list = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        excerpt: projects.excerpt,
        category: projects.category,
        role: projects.role,
        year: projects.year,
        featured: projects.featured,
        coverImageUrl: projects.coverImageUrl,
        liveUrl: projects.liveUrl,
        repositoryUrl: projects.repositoryUrl,
        displayOrder: projects.displayOrder,
        publishedAt: projects.publishedAt,
      })
      .from(projects)
      .where(and(eq(projects.status, "published"), eq(projects.featured, true)))
      .orderBy(asc(projects.displayOrder), desc(projects.publishedAt));

    // Fetch technologies and media in parallel
    const projectsWithTechAndMedia = await Promise.all(
      list.map(async (project) => {
        const [techs, mediaList] = await Promise.all([
          db
            .select({
              id: technologies.id,
              name: technologies.name,
              slug: technologies.slug,
            })
            .from(projectTechnologies)
            .innerJoin(technologies, eq(projectTechnologies.technologyId, technologies.id))
            .where(eq(projectTechnologies.projectId, project.id)),
          db
            .select({ url: projectMedia.url })
            .from(projectMedia)
            .where(eq(projectMedia.projectId, project.id))
            .orderBy(asc(projectMedia.displayOrder))
            .limit(1),
        ]);

        const resolvedCover = project.coverImageUrl || mediaList[0]?.url || null;

        return {
          ...project,
          coverImageUrl: resolvedCover,
          technologies: techs,
        };
      })
    );

    return projectsWithTechAndMedia;
  } catch (error) {
    console.error("Error fetching featured projects:", error);
    return [];
  }
}

export async function getAllPublishedProjects(category?: string) {
  try {
    const query = db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        excerpt: projects.excerpt,
        category: projects.category,
        role: projects.role,
        year: projects.year,
        featured: projects.featured,
        coverImageUrl: projects.coverImageUrl,
        liveUrl: projects.liveUrl,
        repositoryUrl: projects.repositoryUrl,
        displayOrder: projects.displayOrder,
        publishedAt: projects.publishedAt,
      })
      .from(projects)
      .where(
        category && category !== "All"
          ? and(eq(projects.status, "published"), eq(projects.category, category))
          : eq(projects.status, "published")
      )
      .orderBy(asc(projects.displayOrder), desc(projects.publishedAt));

    const list = await query;

    const projectsWithTechAndMedia = await Promise.all(
      list.map(async (project) => {
        const [techs, mediaList] = await Promise.all([
          db
            .select({
              id: technologies.id,
              name: technologies.name,
              slug: technologies.slug,
            })
            .from(projectTechnologies)
            .innerJoin(technologies, eq(projectTechnologies.technologyId, technologies.id))
            .where(eq(projectTechnologies.projectId, project.id)),
          db
            .select({ url: projectMedia.url })
            .from(projectMedia)
            .where(eq(projectMedia.projectId, project.id))
            .orderBy(asc(projectMedia.displayOrder))
            .limit(1),
        ]);

        const resolvedCover = project.coverImageUrl || mediaList[0]?.url || null;

        return {
          ...project,
          coverImageUrl: resolvedCover,
          technologies: techs,
        };
      })
    );

    return projectsWithTechAndMedia;
  } catch (error) {
    console.error("Error fetching all projects:", error);
    return [];
  }
}

export async function getProjectBySlug(slug: string, includeDraft = false) {
  try {
    const [project] = await db
      .select()
      .from(projects)
      .where(
        includeDraft
          ? eq(projects.slug, slug)
          : and(eq(projects.slug, slug), eq(projects.status, "published"))
      )
      .limit(1);

    if (!project) return null;

    const [techs, media, related] = await Promise.all([
      db
        .select({
          id: technologies.id,
          name: technologies.name,
          slug: technologies.slug,
          category: technologies.category,
        })
        .from(projectTechnologies)
        .innerJoin(technologies, eq(projectTechnologies.technologyId, technologies.id))
        .where(eq(projectTechnologies.projectId, project.id)),

      db
        .select()
        .from(projectMedia)
        .where(eq(projectMedia.projectId, project.id))
        .orderBy(asc(projectMedia.displayOrder)),

      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          excerpt: projects.excerpt,
          category: projects.category,
          year: projects.year,
          coverImageUrl: projects.coverImageUrl,
        })
        .from(projects)
        .where(and(eq(projects.status, "published"), eq(projects.category, project.category)))
        .orderBy(asc(projects.displayOrder))
        .limit(3),
    ]);

    const filteredRelated = related.filter((r) => r.id !== project.id).slice(0, 2);

    return {
      ...project,
      technologies: techs,
      media,
      related: filteredRelated,
    };
  } catch (error) {
    console.error("Error fetching project by slug:", error);
    return null;
  }
}

export async function getAdminProjects() {
  try {
    const list = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.displayOrder), desc(projects.updatedAt));

    return list;
  } catch (error) {
    console.error("Error fetching admin projects:", error);
    return [];
  }
}

export async function getProjectById(id: string) {
  try {
    const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (!project) return null;

    // Fetch related tech and media in parallel
    const [techs, media] = await Promise.all([
      db
        .select({
          id: technologies.id,
          name: technologies.name,
          slug: technologies.slug,
        })
        .from(projectTechnologies)
        .innerJoin(technologies, eq(projectTechnologies.technologyId, technologies.id))
        .where(eq(projectTechnologies.projectId, project.id)),

      db
        .select()
        .from(projectMedia)
        .where(eq(projectMedia.projectId, project.id))
        .orderBy(asc(projectMedia.displayOrder)),
    ]);

    return {
      ...project,
      technologies: techs,
      media,
    };
  } catch (error) {
    console.error("Error fetching project by id:", error);
    return null;
  }
}

export async function getAllTechnologies() {
  try {
    return await db.select().from(technologies).orderBy(asc(technologies.name));
  } catch (error) {
    console.error("Error fetching technologies:", error);
    return [];
  }
}

export async function getSiteStats() {
  try {
    const published = await db
      .select({ id: projects.id, category: projects.category })
      .from(projects)
      .where(eq(projects.status, "published"));

    const totalProjects = published.length;
    const uniqueCategories = new Set(published.map((p) => p.category)).size;

    return {
      totalProjectsCount: totalProjects,
      totalProjectsDisplay: totalProjects > 0 ? `${totalProjects}+` : "0",
      totalCategoriesCount: uniqueCategories > 0 ? uniqueCategories : 4,
    };
  } catch (error) {
    console.error("Error fetching site stats:", error);
    return {
      totalProjectsCount: 7,
      totalProjectsDisplay: "7+",
      totalCategoriesCount: 4,
    };
  }
}

export async function getSiteProfile() {
  try {
    const [setting] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "profile"))
      .limit(1);

    // Calculate dynamic experience starting from graduation/work start in 2023
    const careerStartYear = 2023;
    const autoExperienceYears = `${Math.max(1, new Date().getFullYear() - careerStartYear)}+ Yrs`;

    const defaultProfile = {
      name: "Asep Irfan Setiawan",
      title: "Software & Automation Engineer",
      bio: "I design and build reliable software systems, automation workflows, and internal tools that reduce repetitive work and turn operational problems into maintainable engineering solutions.",
      email: "asepirfans.9c@gmail.com",
      phone: "+62 821-2816-5732",
      location: "Garut, West Java, Indonesia",
      linkedin: "https://linkedin.com/in/asepirfans",
      github: "https://github.com/asepirfans",
      resumeUrl: "/CV_Asep_Irfan_Setiawan.pdf",
      availability: "Open to engineering collaborations, automation projects, and technical roles.",
      currentRole: "Software & Automation Engineer",
      currentCompany: "PT Samjin Indonesia (2024 – Present)",
      specialization: "PLC, Vision AI & Industrial IoT",
      education: "B.Eng Automation Engineering",
      educationDetail: "Politeknik Manufaktur Bandung (Cum Laude - 3.62)",
      experienceYears: autoExperienceYears,
      certifications: [
        "Certified Junior Automation Maintenance Engineer (BNSP)",
        "Distinction Graduate — Bangkit Academy (Google, Gojek, Tokopedia)",
        "Certified Electrical Maintenance Technician (BNSP)",
      ],
    };

    if (!setting) {
      return defaultProfile;
    }

    const savedValues = (setting.value as any) || {};

    return {
      ...defaultProfile,
      ...savedValues,
      // If user left experience empty, use auto-calculated dynamic experience
      experienceYears: savedValues.experienceYears || autoExperienceYears,
      certifications: Array.isArray(savedValues.certifications) && savedValues.certifications.length > 0
        ? savedValues.certifications
        : defaultProfile.certifications,
    };
  } catch (error) {
    console.error("Error fetching site profile:", error);
    const careerStartYear = 2023;
    const autoExperienceYears = `${Math.max(1, new Date().getFullYear() - careerStartYear)}+ Yrs`;

    return {
      name: "Asep Irfan Setiawan",
      title: "Software & Automation Engineer",
      bio: "I design and build reliable software systems, automation workflows, and internal tools that reduce repetitive work and turn operational problems into maintainable engineering solutions.",
      email: "asepirfans.9c@gmail.com",
      phone: "+62 821-2816-5732",
      location: "Garut, West Java, Indonesia",
      linkedin: "https://linkedin.com/in/asepirfans",
      github: "https://github.com/asepirfans",
      resumeUrl: "/CV_Asep_Irfan_Setiawan.pdf",
      availability: "Open to engineering collaborations, automation projects, and technical roles.",
      currentRole: "Software & Automation Engineer",
      currentCompany: "PT Samjin Indonesia (2024 – Present)",
      specialization: "PLC, Vision AI & Industrial IoT",
      education: "B.Eng Automation Engineering",
      educationDetail: "Politeknik Manufaktur Bandung (Cum Laude - 3.62)",
      experienceYears: autoExperienceYears,
    };
  }
}

export const DEFAULT_EXPERIENCES = [
  {
    id: "exp-1",
    period: "Oct 2024 – Present",
    role: "Automation & Software Engineer",
    company: "PT Samjin Indonesia",
    location: "Bekasi / Cikarang, Indonesia",
    points: [
      "Built and deployed an OCR-based LCD inspection system for remote control screens, dropping defect escapes from several weekly to 0–1.",
      "Engineered deep learning computer vision model (YOLOv8) to automatically identify and classify NG (defective) products inline.",
      "Developed custom internal factory digitalization systems from scratch (incoming goods QC, production tracking, overtime logs), eliminating physical paper workflows.",
      "Implemented industrial IoT data pipelines streaming machine telemetry from PLCs and ESP32 microcontrollers into real-time monitoring interfaces via Modbus protocol.",
      "Programmed and optimized Mitsubishi, Omron, and LS Master PLCs, reducing required operators per production area from 3 to 1–2.",
      "Key Achievement: Awarded Best Employee 2025 (Digitalization & Automation category) out of 300+ company-wide employees.",
    ],
  },
  {
    id: "exp-2",
    period: "Aug 2024 – Sep 2024",
    role: "Automation & Backend Engineer (Freelance)",
    company: "PT Samudra Teknologi Pertiwi",
    location: "Bandung, Indonesia",
    points: [
      "Designed and built an Autonomous Mobile Archive Cabinet System integrating electromechanical robotics with software control.",
      "Implemented bidirectional Modbus communication between PLC and Raspberry Pi for real-time motion control, localization, and safety telemetry.",
      "Developed RESTful APIs and backend services using Python (Flask) and PostgreSQL to manage cabinet coordinate grids and retrieval commands.",
      "Conducted electrical safety wiring, signal troubleshooting, and compliance checks for stable field deployment.",
    ],
  },
  {
    id: "exp-3",
    period: "Feb 2023 – Jul 2023",
    role: "Cloud Computing Cohort (Distinction Graduate)",
    company: "Bangkit Academy (Google, Tokopedia, Gojek & Traveloka)",
    location: "Remote, Indonesia",
    points: [
      "Engineered scalable RESTful microservices for the capstone project using FastAPI (Python) and Node.js.",
      "Configured and deployed automated CI/CD pipelines via GitHub Actions into Google Cloud Run containers.",
      "Awarded Distinction Graduate (top-tier) and ranked in the Top 50 Final Capstone Projects nationwide.",
    ],
  },
];

export async function getSiteExperiences() {
  try {
    const [setting] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "experiences"))
      .limit(1);

    if (!setting || !Array.isArray(setting.value) || setting.value.length === 0) {
      return DEFAULT_EXPERIENCES;
    }

    return setting.value as typeof DEFAULT_EXPERIENCES;
  } catch (error) {
    console.error("Error fetching site experiences:", error);
    return DEFAULT_EXPERIENCES;
  }
}
