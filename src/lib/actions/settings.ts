"use server";

import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidateSite } from "@/lib/utils/revalidate";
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
          // Keep the fields that are edited elsewhere
          value: { ...(existing[0].value as object), ...profileData },
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, "profile"));
    } else {
      await db.insert(siteSettings).values({
        key: "profile",
        value: profileData,
      });
    }

    revalidateSite();

    return { success: true };
  } catch (error: any) {
    console.error("Error updating profile settings:", error);
    return { success: false, error: error.message };
  }
}
