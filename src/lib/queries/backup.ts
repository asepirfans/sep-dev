import type { Project, ProjectMedia, Technology } from "@/db/schema";

// Public pages read from Postgres. When that connection fails, the same rows
// are read over HTTPS from the Supabase API, so the site never goes blank.

const PAUSE_MS = 60_000;
let directDownUntil = 0;

/** Runs `direct`; if it fails, runs `backup`. Throws only when both fail. */
export async function withBackup<T>(what: string, direct: () => Promise<T>, backup: () => Promise<T>): Promise<T> {
  // After a failure, skip the slow connection attempt for a while
  if (Date.now() >= directDownUntil) {
    try {
      return await direct();
    } catch (error) {
      directDownUntil = Date.now() + PAUSE_MS;
      const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
      console.error(`Database connection failed while reading ${what}; using the Supabase API.`, cause);
    }
  }
  return backup();
}

async function read<T>(path: string): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set.");
  }
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(10_000),
    // Admin edits and new projects show up within a minute or two
    next: { revalidate: 60 },
  });
  if (!response.ok) throw new Error(`Supabase API answered ${response.status} for ${path.split("?")[0]}.`);
  return response.json();
}

type Row = Record<string, unknown>;

/** published_at -> publishedAt, with dates as Date objects like Drizzle returns. */
function toCamel<T>(row: Row): T {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      key.endsWith("_at") && typeof value === "string" ? new Date(value) : value,
    ])
  ) as T;
}

export type BackupProject = Project & { technologies: Technology[]; media: ProjectMedia[] };

/** Published projects in display order. `filter` is an extra PostgREST condition. */
export async function readProjects(filter = ""): Promise<BackupProject[]> {
  const rows = await read<Row[]>(
    "projects?select=*,project_technologies(technologies(*)),project_media(*)" +
      "&status=eq.published&order=display_order.asc,published_at.desc&project_media.order=display_order.asc" +
      filter
  );
  return rows.map(({ project_technologies, project_media, ...row }) => ({
    ...toCamel<Project>(row),
    technologies: (project_technologies as { technologies: Row }[]).map((link) => toCamel<Technology>(link.technologies)),
    media: (project_media as Row[]).map((item) => toCamel<ProjectMedia>(item)),
  }));
}

export async function readTechnologies(): Promise<Technology[]> {
  return (await read<Row[]>("technologies?select=*&order=name.asc")).map((row) => toCamel<Technology>(row));
}

export async function readSetting(key: string): Promise<{ value: unknown } | undefined> {
  return (await read<{ value: unknown }[]>(`site_settings?select=value&key=eq.${encodeURIComponent(key)}`))[0];
}
