"use server";

import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/lib/auth/admin";
import { createClient } from "@supabase/supabase-js";

export async function updateAboutAndExperiencesAction(payload: {
  profile?: any;
  experiences?: any[];
}) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    // 1. Update Profile if provided
    if (payload.profile) {
      const [existingProfile] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "profile"))
        .limit(1);

      if (existingProfile) {
        await db
          .update(siteSettings)
          .set({
            value: {
              ...(existingProfile.value as any),
              ...payload.profile,
            },
            updatedAt: new Date(),
          })
          .where(eq(siteSettings.key, "profile"));
      } else {
        await db.insert(siteSettings).values({
          key: "profile",
          value: payload.profile,
        });
      }
    }

    // 2. Update Experiences if provided
    if (payload.experiences) {
      const [existingExp] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "experiences"))
        .limit(1);

      if (existingExp) {
        await db
          .update(siteSettings)
          .set({
            value: payload.experiences,
            updatedAt: new Date(),
          })
          .where(eq(siteSettings.key, "experiences"));
      } else {
        await db.insert(siteSettings).values({
          key: "experiences",
          value: payload.experiences,
        });
      }
    }

    revalidatePath("/about");
    revalidatePath("/admin/about");
    revalidatePath("/admin/settings");
    revalidatePath("/");

    return { success: true };
  } catch (error: any) {
    console.error("Error updating about/experiences settings:", error);
    return { success: false, error: error.message || "Failed to update settings" };
  }
}

export async function uploadResumeAction(formData: FormData): Promise<{
  success: boolean;
  url?: string;
  error?: string;
}> {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthenticated) {
      return { success: false, error: "Unauthorized: Admin access required." };
    }

    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No CV/Resume file selected." };
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://weqnhbkrhwqbbcziyahx.supabase.co";
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "";

    if (!supabaseKey) {
      return {
        success: false,
        error: "Supabase API key is missing. Please check .env.local",
      };
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const fileExt = file.name.split(".").pop()?.toLowerCase() || "pdf";
    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .replace(new RegExp(`\\.${fileExt}$`), "");
    const fileName = `resumes/${Date.now()}-${safeName}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from("assets")
      .upload(fileName, buffer, {
        contentType: file.type || "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("Supabase Storage CV upload error:", uploadError);
      return { success: false, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("assets").getPublicUrl(fileName);

    // Automatically update resumeUrl in profile site settings
    const [existingProfile] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "profile"))
      .limit(1);

    if (existingProfile) {
      await db
        .update(siteSettings)
        .set({
          value: {
            ...(existingProfile.value as any),
            resumeUrl: publicUrl,
          },
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, "profile"));
    }

    revalidatePath("/about");
    revalidatePath("/admin/about");
    revalidatePath("/");

    return {
      success: true,
      url: publicUrl,
    };
  } catch (error: any) {
    console.error("Error uploading CV to Supabase:", error);
    return { success: false, error: error.message || "Failed to upload CV file." };
  }
}
