"use server";

import { db } from "@/db";
import { projects, projectTechnologies, projectMedia, type Project } from "@/db/schema";
import type { ZodError } from "zod";
import { projectSchema, ProjectFormData } from "@/lib/validations/project";
import { eq } from "drizzle-orm";
import { revalidateSite } from "@/lib/utils/revalidate";
import { checkAdminAuth } from "@/lib/auth/admin";

export interface ProjectActionResult {
  success: boolean;
  error?: string;
  /** First message per form field, keyed by field name. */
  fieldErrors?: Record<string, string>;
  project?: Project;
}

function invalidForm(error: ZodError): ProjectActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
  return { success: false, error: "Some fields need a fix.", fieldErrors };
}

function saveFailed(error: unknown): ProjectActionResult {
  console.error("Error saving project:", error);
  // Drizzle wraps the Postgres error; 23505 is a unique violation, here always the slug
  const { code, cause } = error as { code?: string; cause?: { code?: string } };
  if (code === "23505" || cause?.code === "23505") {
    return {
      success: false,
      error: "Some fields need a fix.",
      fieldErrors: { slug: "Another project already uses this address." },
    };
  }
  return { success: false, error: "The project could not be saved. Try again in a moment." };
}

export async function createProjectAction(formData: ProjectFormData): Promise<ProjectActionResult> {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const parsed = projectSchema.safeParse(formData);
    if (!parsed.success) return invalidForm(parsed.error);

    const { technologyIds, galleryImages, ...projectData } = parsed.data;

    let insertedProject: any;

    await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(projects)
        .values({
          ...projectData,
          coverImageUrl: projectData.coverImageUrl || null,
          liveUrl: projectData.liveUrl || null,
          repositoryUrl: projectData.repositoryUrl || null,
          publishedAt: projectData.status === "published" ? new Date() : null,
        })
        .returning();

      insertedProject = inserted;

      // Insert technologies
      if (technologyIds && technologyIds.length > 0) {
        const techRows = technologyIds.map((techId) => ({
          projectId: inserted.id,
          technologyId: techId,
        }));
        await tx.insert(projectTechnologies).values(techRows);
      }

      // Insert media (cover image + gallery images)
      const mediaToInsert: any[] = [];
      if (inserted.coverImageUrl) {
        mediaToInsert.push({
          projectId: inserted.id,
          mediaType: "image",
          url: inserted.coverImageUrl,
          altText: `${inserted.title} Cover`,
          displayOrder: 0,
        });
      }

      if (galleryImages && galleryImages.length > 0) {
        galleryImages.forEach((imgUrl, idx) => {
          if (imgUrl && imgUrl.trim() !== "" && imgUrl !== inserted.coverImageUrl) {
            mediaToInsert.push({
              projectId: inserted.id,
              mediaType: "image",
              url: imgUrl.trim(),
              altText: `${inserted.title} Gallery Image ${idx + 1}`,
              displayOrder: idx + 1,
            });
          }
        });
      }

      if (mediaToInsert.length > 0) {
        await tx.insert(projectMedia).values(mediaToInsert);
      }
    });

    revalidateSite();

    return { success: true, project: insertedProject };
  } catch (error: any) {
    return saveFailed(error);
  }
}

export async function updateProjectAction(id: string, formData: ProjectFormData): Promise<ProjectActionResult> {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const parsed = projectSchema.safeParse(formData);
    if (!parsed.success) return invalidForm(parsed.error);

    const { technologyIds, galleryImages, ...projectData } = parsed.data;

    let updatedProject: any;

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(projects)
        .set({
          ...projectData,
          coverImageUrl: projectData.coverImageUrl || null,
          liveUrl: projectData.liveUrl || null,
          repositoryUrl: projectData.repositoryUrl || null,
          publishedAt: projectData.status === "published" ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, id))
        .returning();

      if (!updated) return;
      updatedProject = updated;

      // Update technology associations in single transaction
      await tx.delete(projectTechnologies).where(eq(projectTechnologies.projectId, id));

      if (technologyIds && technologyIds.length > 0) {
        const techRows = technologyIds.map((techId) => ({
          projectId: id,
          technologyId: techId,
        }));
        await tx.insert(projectTechnologies).values(techRows);
      }

      // Update project media (cover + gallery)
      await tx.delete(projectMedia).where(eq(projectMedia.projectId, id));

      const mediaToInsert: any[] = [];
      if (updated.coverImageUrl) {
        mediaToInsert.push({
          projectId: updated.id,
          mediaType: "image",
          url: updated.coverImageUrl,
          altText: `${updated.title} Cover`,
          displayOrder: 0,
        });
      }

      if (galleryImages && galleryImages.length > 0) {
        galleryImages.forEach((imgUrl, idx) => {
          if (imgUrl && imgUrl.trim() !== "" && imgUrl !== updated.coverImageUrl) {
            mediaToInsert.push({
              projectId: updated.id,
              mediaType: "image",
              url: imgUrl.trim(),
              altText: `${updated.title} Gallery Image ${idx + 1}`,
              displayOrder: idx + 1,
            });
          }
        });
      }

      if (mediaToInsert.length > 0) {
        await tx.insert(projectMedia).values(mediaToInsert);
      }
    });

    if (!updatedProject) {
      return { success: false, error: "Project not found or not updated" };
    }

    revalidateSite();

    return { success: true, project: updatedProject };
  } catch (error: any) {
    return saveFailed(error);
  }
}

export async function togglePublishAction(id: string, currentStatus: string) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const nextStatus = currentStatus === "published" ? "draft" : "published";
    const publishedAt = nextStatus === "published" ? new Date() : null;

    const [updated] = await db
      .update(projects)
      .set({
        status: nextStatus,
        publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    revalidateSite();

    return { success: true, status: nextStatus };
  } catch (error: any) {
    console.error("Error toggling project publish status:", error);
    return { success: false, error: error.message };
  }
}

export async function toggleFeaturedAction(id: string, currentFeatured: boolean) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const nextFeatured = !currentFeatured;

    await db
      .update(projects)
      .set({
        featured: nextFeatured,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id));

    revalidateSite();

    return { success: true, featured: nextFeatured };
  } catch (error: any) {
    console.error("Error toggling featured status:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteProjectAction(id: string) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const [deleted] = await db.delete(projects).where(eq(projects.id, id)).returning();

    revalidateSite();

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting project:", error);
    return { success: false, error: error.message };
  }
}

export async function reorderProjectsAction(orderedIds: string[]) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    await db.transaction(async (tx) => {
      for (let i = 0; i < orderedIds.length; i++) {
        await tx
          .update(projects)
          .set({ displayOrder: i + 1 })
          .where(eq(projects.id, orderedIds[i]));
      }
    });

    revalidateSite();

    return { success: true };
  } catch (error: any) {
    console.error("Error reordering projects:", error);
    return { success: false, error: error.message };
  }
}
