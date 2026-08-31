"use server";

import { db } from "@/db";
import { projects, projectTechnologies, projectMedia } from "@/db/schema";
import { projectSchema, ProjectFormData } from "@/lib/validations/project";
import { eq, asc, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/lib/auth/admin";

export async function createProjectAction(formData: ProjectFormData) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    let validated;
    try {
      validated = projectSchema.parse(formData);
    } catch (err: any) {
      if (err.errors) {
        const readableErrors = err.errors
          .map((e: any) => `• ${e.path.join(".")}: ${e.message}`)
          .join("\n");
        return { success: false, error: `Please check the following required fields:\n${readableErrors}` };
      }
      return { success: false, error: err.message || "Validation failed" };
    }

    const { technologyIds, galleryImages, ...projectData } = validated;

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

    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return { success: true, project: insertedProject };
  } catch (error: any) {
    console.error("Error creating project:", error);
    return { success: false, error: error.message || "Failed to create project" };
  }
}

export async function updateProjectAction(id: string, formData: ProjectFormData) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    let validated;
    try {
      validated = projectSchema.parse(formData);
    } catch (err: any) {
      if (err.errors) {
        const readableErrors = err.errors
          .map((e: any) => `• ${e.path.join(".")}: ${e.message}`)
          .join("\n");
        return { success: false, error: `Please check the following required fields:\n${readableErrors}` };
      }
      return { success: false, error: err.message || "Validation failed" };
    }

    const { technologyIds, galleryImages, ...projectData } = validated;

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

    revalidatePath("/projects");
    revalidatePath(`/projects/${updatedProject.slug}`);
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return { success: true, project: updatedProject };
  } catch (error: any) {
    console.error("Error updating project:", error);
    return { success: false, error: error.message || "Failed to update project" };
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

    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/");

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

    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/");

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

    revalidatePath("/projects");
    if (deleted) {
      revalidatePath(`/projects/${deleted.slug}`);
    }
    revalidatePath("/admin/projects");
    revalidatePath("/");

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
          .set({ displayOrder: i + 1, updatedAt: new Date() })
          .where(eq(projects.id, orderedIds[i]));
      }
    });

    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return { success: true };
  } catch (error: any) {
    console.error("Error reordering projects:", error);
    return { success: false, error: error.message };
  }
}

export async function autoSequenceProjectsAction() {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const allProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .orderBy(asc(projects.displayOrder), desc(projects.updatedAt));

    await db.transaction(async (tx) => {
      for (let i = 0; i < allProjects.length; i++) {
        await tx
          .update(projects)
          .set({ displayOrder: i + 1, updatedAt: new Date() })
          .where(eq(projects.id, allProjects[i].id));
      }
    });

    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/");

    return { success: true };
  } catch (error: any) {
    console.error("Error auto-sequencing projects:", error);
    return { success: false, error: error.message };
  }
}
