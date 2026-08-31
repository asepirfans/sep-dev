"use server";

import { db } from "@/db";
import { technologies } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/lib/auth/admin";

export async function createTechnologyAction(payload: {
  name: string;
  category?: string;
}) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const trimmedName = payload.name.trim();
    if (!trimmedName) {
      return { success: false, error: "Technology name is required." };
    }

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    // Check if technology with same slug already exists
    const [existing] = await db
      .select()
      .from(technologies)
      .where(eq(technologies.slug, slug))
      .limit(1);

    if (existing) {
      return {
        success: true,
        technology: existing,
        message: "Technology already exists, selected automatically.",
      };
    }

    const [inserted] = await db
      .insert(technologies)
      .values({
        name: trimmedName,
        slug,
        category: payload.category?.trim() || "General",
      })
      .returning();

    revalidatePath("/about");
    revalidatePath("/admin/about");
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
    revalidatePath("/");

    return { success: true, technology: inserted };
  } catch (error: any) {
    console.error("Error creating technology:", error);
    return { success: false, error: error.message || "Failed to create technology." };
  }
}

export async function deleteTechnologyAction(id: string) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    await db.delete(technologies).where(eq(technologies.id, id));

    revalidatePath("/about");
    revalidatePath("/admin/about");
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
    revalidatePath("/");

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting technology:", error);
    return { success: false, error: error.message || "Failed to delete technology." };
  }
}
