"use server";

import { createClient } from "@supabase/supabase-js";
import { checkAdminAuth } from "@/lib/auth/admin";

export async function uploadProjectImageAction(formData: FormData): Promise<{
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
      return { success: false, error: "No file selected." };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://weqnhbkrhwqbbcziyahx.supabase.co";
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "";

    if (!supabaseKey) {
      return {
        success: false,
        error:
          "Supabase API key is missing. Please set NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY in .env.local (from Supabase Dashboard -> Project Settings -> API).",
      };
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .replace(new RegExp(`\\.${fileExt}$`), "");
    const fileName = `projects/${Date.now()}-${safeName}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data, error: uploadError } = await supabase.storage
      .from("assets")
      .upload(fileName, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: true,
      });

    if (uploadError) {
      console.error("Supabase Storage upload error:", uploadError);
      return { success: false, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("assets").getPublicUrl(fileName);

    return {
      success: true,
      url: publicUrl,
    };
  } catch (error: any) {
    console.error("Error uploading to Supabase Storage:", error);
    return { success: false, error: error.message || "Failed to upload image." };
  }
}
