export const CATEGORY_LABELS: Record<string, string> = {
  AI: "Vision & AI",
  PLC: "PLC",
  IOT: "IoT",
  WEB: "Web",
  WEB_INDUSTRIAL: "Factory web",
  WEB_PERSONAL: "Personal web",
  FACTORY_WEB: "Web",
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category.toUpperCase()] ?? category;
}

/** "https://www.github.com/name/" -> "github.com/name" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** Accepts "+62 821-..." as well as the local "0821-..." form. */
export function whatsappUrl(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0/, "62");
  return digits ? `https://wa.me/${digits}` : null;
}

/** First line of a bulleted Markdown field as plain text. */
export function firstPoint(text?: string | null): string | null {
  const line = text?.split("\n").find((l) => l.trim());
  return (
    keepRanges(line)
      ?.replace(/^\s*(?:[•*-]|\d+\.)\s+/, "")
      .replace(/\*\*/g, "")
      .trim() || null
  );
}

/** "Main name: longer explanation" -> main name plus a smaller second line. */
export function splitTitle(full: string): { title: string; subtitle: string | null } {
  const [, title, subtitle] = full.match(/^([^:]+):\s+(.+)$/) ?? [];
  return title ? { title, subtitle } : { title: full, subtitle: null };
}

/** Keeps number ranges such as "0–1" from breaking across lines. */
export function keepRanges<T extends string | undefined>(text: T): T {
  return text?.replace(/(\d)–(?=\d)/g, "$1\u2060–\u2060") as T;
}

/** Projects with a film in public/videos: <slug>.mp4 and <slug>.jpg. */
const FILMED = new Set(["celengan-genz", "website-tracking-progres-gym", "qc-inspection-system"]);

export function projectVideo(slug: string): { src: string; poster: string } | null {
  return FILMED.has(slug) ? { src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.jpg` } : null;
}

/** Several "live" links lead to a YouTube recording instead of a site. */
export function youtubeVideo(url: string | null): { id: string; upright: boolean } | null {
  const match = url?.match(
    /^https?:\/\/(?:(?:www|m)\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|(shorts)\/|embed\/|live\/))([\w-]{11})(?![\w-])/
  );
  return match ? { id: match[2], upright: match[1] === "shorts" } : null;
}

export interface ContactProfile {
  email: string;
  phone?: string | null;
  linkedin?: string | null;
  github?: string | null;
  resumeUrl?: string | null;
}

/** Every way to reach the owner besides email, skipping empty ones. */
export function contactChannels(profile: ContactProfile): { label: string; text: string; href: string }[] {
  return [
    { label: "WhatsApp", text: profile.phone ?? "", href: whatsappUrl(profile.phone) ?? "" },
    { label: "LinkedIn", text: displayUrl(profile.linkedin ?? ""), href: profile.linkedin ?? "" },
    { label: "GitHub", text: displayUrl(profile.github ?? ""), href: profile.github ?? "" },
    { label: "CV", text: "Open PDF", href: profile.resumeUrl ?? "" },
  ].filter((channel) => channel.href);
}
