import { z } from "zod";

const optionalUrl = z
  .string()
  .refine((value) => value === "" || (/^https?:\/\//.test(value) && URL.canParse(value)), {
    message: "Use a full link that starts with https://",
  })
  .optional()
  .nullable();

/** A full link, or a photo that ships with the site in public/photos. */
const photoUrl = z
  .string()
  .refine((value) => /^\/photos\/[\w./-]+$/.test(value) || optionalUrl.safeParse(value).success, {
    message: "Use a full link that starts with https://",
  })
  .optional()
  .nullable();

export const projectSchema = z.object({
  title: z.string().min(2, "Write a title."),
  slug: z
    .string()
    .min(2, "Write a page address.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Only lowercase letters, numbers and single hyphens."),
  excerpt: z.string().min(10, "Write at least 10 characters."),
  overview: z.string().min(20, "Write at least 20 characters."),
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
  category: z.string().min(2, "Choose a category."),
  role: z.string().optional().nullable(),
  year: z.coerce.number().int().min(2000, "Use a year from 2000 on.").max(2100, "That year is too far away.").optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().default(0),
  coverImageUrl: photoUrl,
  liveUrl: optionalUrl,
  repositoryUrl: optionalUrl,
  technologyIds: z.array(z.string()).default([]),
  galleryImages: z.array(z.string()).default([]),
});

export type ProjectFormData = z.infer<typeof projectSchema>;
