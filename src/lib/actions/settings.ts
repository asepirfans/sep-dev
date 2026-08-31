"use server";

import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/lib/auth/admin";

export async function updateProfileSettingsAction(profileData: any) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const existing = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "profile"))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(siteSettings)
        .set({
          value: profileData,
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, "profile"));
    } else {
      await db.insert(siteSettings).values({
        key: "profile",
        value: profileData,
      });
    }

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/admin/settings");

    return { success: true };
  } catch (error: any) {
    console.error("Error updating profile settings:", error);
    return { success: false, error: error.message };
  }
}
