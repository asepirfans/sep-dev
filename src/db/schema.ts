import { pgTable, text, uuid, smallint, boolean, integer, timestamp, jsonb, primaryKey, index, uniqueIndex } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  overview: text("overview").notNull(),
  problem: text("problem"),
  goals: text("goals"),
  responsibilities: text("responsibilities"),
  architecture: text("architecture"),
  engineeringDecisions: text("engineering_decisions"),
  challenges: text("challenges"),
  solution: text("solution"),
  automationDetails: text("automation_details"),
  performance: text("performance"),
  outcome: text("outcome"),
  lessonsLearned: text("lessons_learned"),
  category: text("category").notNull(),
  role: text("role"),
  year: smallint("year"),
  status: text("status", { enum: ["draft", "published", "archived"] }).notNull().default("draft"),
  featured: boolean("featured").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  coverImageUrl: text("cover_image_url"),
  liveUrl: text("live_url"),
  repositoryUrl: text("repository_url"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("projects_slug_idx").on(table.slug),
  index("projects_status_order_idx").on(table.status, table.displayOrder, table.publishedAt),
  index("projects_featured_published_idx")
    .on(table.displayOrder, table.publishedAt)
    .where(sql`status = 'published' AND featured = true`),
  index("projects_category_status_idx").on(table.category, table.status, table.publishedAt),
]);

export const technologies = pgTable("technologies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category"), // e.g. 'Automation & Hardware', 'Software & AI', 'Databases & Cloud'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("technologies_slug_idx").on(table.slug),
]);

export const projectTechnologies = pgTable("project_technologies", {
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  technologyId: uuid("technology_id").notNull().references(() => technologies.id, { onDelete: "cascade" }),
}, (table) => [
  primaryKey({ columns: [table.projectId, table.technologyId] }),
  index("project_technologies_technology_idx").on(table.technologyId, table.projectId),
]);

export const projectMedia = pgTable("project_media", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  mediaType: text("media_type").notNull().default("image"), // 'image' | 'diagram' | 'video' | 'mockup'
  url: text("url").notNull(),
  altText: text("alt_text"),
  caption: text("caption"),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("project_media_project_order_idx").on(table.projectId, table.displayOrder),
]);

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Relations
export const projectsRelations = relations(projects, ({ many }) => ({
  projectTechnologies: many(projectTechnologies),
  media: many(projectMedia),
}));

export const technologiesRelations = relations(technologies, ({ many }) => ({
  projectTechnologies: many(projectTechnologies),
}));

export const projectTechnologiesRelations = relations(projectTechnologies, ({ one }) => ({
  project: one(projects, {
    fields: [projectTechnologies.projectId],
    references: [projects.id],
  }),
  technology: one(technologies, {
    fields: [projectTechnologies.technologyId],
    references: [technologies.id],
  }),
}));

export const projectMediaRelations = relations(projectMedia, ({ one }) => ({
  project: one(projects, {
    fields: [projectMedia.projectId],
    references: [projects.id],
  }),
}));

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Technology = typeof technologies.$inferSelect;
export type NewTechnology = typeof technologies.$inferInsert;
export type ProjectMedia = typeof projectMedia.$inferSelect;
export type NewProjectMedia = typeof projectMedia.$inferInsert;
export type SiteSetting = typeof siteSettings.$inferSelect;
