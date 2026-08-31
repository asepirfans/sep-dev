/**
 * Converts various image URLs (including Google Drive share links) into direct loadable image URLs.
 */
export function formatImageUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();

  // Pattern 1: https://drive.google.com/file/d/FILE_ID/...
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`;
  }

  // Pattern 2: https://drive.google.com/open?id=FILE_ID or drive.google.com/uc?id=FILE_ID
  const driveParamMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([a-zA-Z0-9_-]+)/);
  if (driveParamMatch && driveParamMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveParamMatch[1]}`;
  }

  // Pattern 3: Clean up any lh3.googleusercontent.com/d/FILE_ID
  const lh3Match = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match && lh3Match[1]) {
    return `https://drive.google.com/uc?export=view&id=${lh3Match[1]}`;
  }

  return trimmed;
}
