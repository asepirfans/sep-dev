import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters"),
  overview: z.string().min(20, "Overview must be at least 20 characters"),
  problem: z.string().optional().nullable(),
  goals: z.string().optional().nullable(),
  responsibilities: z.string().optional().nullable(),
  architecture: z.string().optional().nullable(),
  engineeringDecisions: z.string().optional().nullable(),
  challenges: z.string().optional().nullable(),
  solution: z.string().optional().nullable(),
  automationDetails: z.string().optional().nullable(),
  performance: z.string().optional().nullable(),
  outcome: z.string().optional().nullable(),
  lessonsLearned: z.string().optional().nullable(),
  category: z.string().min(2, "Category is required"),
  role: z.string().optional().nullable(),
  year: z.coerce.number().int().min(2000).max(2100).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().default(0),
  coverImageUrl: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  liveUrl: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  repositoryUrl: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  technologyIds: z.array(z.string()).default([]),
  galleryImages: z.array(z.string()).default([]),
});

export type ProjectFormData = z.infer<typeof projectSchema>;
