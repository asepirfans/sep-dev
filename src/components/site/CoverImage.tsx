import Image from "next/image";
import { formatImageUrl } from "@/lib/utils/image";

interface CoverImageProps {
  src?: string | null;
  alt: string;
  /** Wide photos are cropped to fill tall boxes, so count the height too: "max(100vw, 190vh)". */
  sizes: string;
  className?: string;
  eager?: boolean;
}

/** Hosts allowed by images.remotePatterns in next.config.ts. */
function canOptimize(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const { protocol, hostname } = new URL(url);
    return (
      protocol === "https:" &&
      (hostname.endsWith(".supabase.co") || hostname.endsWith(".unsplash.com"))
    );
  } catch {
    return false;
  }
}

/** Fills its positioned parent. Other hosts (e.g. Google Drive) load directly. */
export function CoverImage({ src, alt, sizes, className = "object-cover", eager }: CoverImageProps) {
  // Unsplash links carry their own width limit
  const url = formatImageUrl(src).replace(
    /^(https:\/\/images\.unsplash\.com\/.*[?&]w=)\d+/,
    (_, link: string) => `${link}2400`
  );
  if (!url) return null;
  const loading = eager ? "eager" : "lazy";

  if (canOptimize(url)) {
    return <Image src={url} alt={alt} fill sizes={sizes} quality={90} loading={loading} className={className} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} loading={loading} className={`absolute inset-0 h-full w-full ${className}`} />
  );
}
