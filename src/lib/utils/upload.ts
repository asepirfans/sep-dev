/** Just under the server action limit in next.config.ts. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const MAX_EDGE = 2560;

/** Phone photos are far larger than the site needs, so shrink them before they are sent. */
export async function preparePhoto(file: File): Promise<File> {
  if (file.size < 1024 * 1024) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.92));
  if (!blob) return file;
  // Browsers without WebP encoding answer with a PNG
  const extension = blob.type === "image/webp" ? "webp" : "png";
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + `.${extension}`, { type: blob.type });
}
