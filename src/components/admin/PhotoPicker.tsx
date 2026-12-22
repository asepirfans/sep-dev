"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/admin/ui";
import { CoverImage } from "@/components/site/CoverImage";
import { uploadProjectImageAction } from "@/lib/actions/upload";
import { formatImageUrl } from "@/lib/utils/image";
import { MAX_UPLOAD_BYTES, preparePhoto } from "@/lib/utils/upload";

interface PhotoPickerProps {
  /** The first photo is the cover. */
  photos: string[];
  /** Takes an updater, because uploads finish while other edits go on. */
  onChange: (update: (photos: string[]) => string[]) => void;
}

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string>();

  const add = (url: string) => onChange((current) => (current.includes(url) ? current : [...current, url]));

  const upload = async (files: File[]) => {
    setError(null);
    const failed: string[] = [];
    let reason = "";
    for (const [index, original] of files.entries()) {
      setUploading(`Uploading ${index + 1} of ${files.length}…`);
      try {
        const file = await preparePhoto(original);
        if (file.size > MAX_UPLOAD_BYTES) throw new Error("The file is larger than 4 MB.");
        const body = new FormData();
        body.append("file", file);
        const res = await uploadProjectImageAction(body);
        if (!res.success || !res.url) throw new Error(res.error);
        add(res.url);
      } catch (cause) {
        failed.push(original.name);
        reason = cause instanceof Error ? cause.message : "";
      }
    }
    if (failed.length > 0) setError(`Not uploaded: ${failed.join(", ")}. ${reason}`);
    setUploading("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const addLink = () => {
    const url = formatImageUrl(link);
    if (!/^https?:\/\//.test(url) || !URL.canParse(url)) {
      setLinkError("Use a full link that starts with https://");
      return;
    }
    add(url);
    setLink("");
    setLinkError(undefined);
  };

  return (
    <>
      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {photos.map((url, index) => (
            <li key={url}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-line">
                <CoverImage src={url} alt={`Photo ${index + 1}`} sizes="(min-width: 640px) 260px, 45vw" className="object-cover" />
              </div>
              <div className="flex flex-wrap justify-between gap-x-3">
                {index === 0 ? (
                  <p className="py-2 font-semibold">Cover</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => onChange((current) => [url, ...current.filter((other) => other !== url)])}
                    className="link cursor-pointer py-2"
                  >
                    Make cover
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => onChange((current) => current.filter((other) => other !== url))}
                  className="link cursor-pointer py-2 text-alert"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div>
        <input
          ref={fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          hidden
          onChange={(event) => upload([...(event.target.files ?? [])])}
        />
        <button type="button" disabled={!!uploading} onClick={() => fileInput.current?.click()} className="abtn">
          {uploading || "Upload photos"}
        </button>
        <p role="alert" className="mt-3 font-semibold text-alert empty:hidden">
          {error}
        </p>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <TextField
          label="Or paste a photo link"
          hint="Google Drive links work when anyone with the link can view"
          type="url"
          value={link}
          error={linkError}
          onChange={(event) => setLink(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            addLink();
          }}
        />
        <button type="button" disabled={!link.trim()} onClick={addLink} className="abtn justify-self-start">
          Add
        </button>
      </div>
    </>
  );
}
