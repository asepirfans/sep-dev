"use client";

import { useEffect, useRef, useState } from "react";
import { CoverImage } from "@/components/site/CoverImage";
import { formatImageUrl } from "@/lib/utils/image";

const SLIDE_MS = 4000;

interface ProjectImageCarouselProps {
  images: Array<{
    url: string;
    caption?: string | null;
    altText?: string | null;
  }>;
  title: string;
}

/** Moves to the next photo by itself, round and round, except while one is open full size. */
export function ProjectImageCarousel({ images, title }: ProjectImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const slidesRef = useRef<HTMLButtonElement>(null);

  const valid = images.filter((image) => image.url?.trim());
  const count = valid.length;

  useEffect(() => {
    if (count < 2 || zoomed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = (index + 1) % count;
    let timer: number;
    const advance = () => {
      // On a slow connection, wait for the photo rather than fade to an empty frame
      if (slidesRef.current?.querySelectorAll("img")[next]?.complete === false) {
        timer = window.setTimeout(advance, 300);
      } else {
        setIndex(next);
      }
    };
    timer = window.setTimeout(advance, SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, count, zoomed]);

  if (count === 0) return null;

  const current = valid[index];
  const alt = current.altText || title;

  return (
    <figure>
      <button
        ref={slidesRef}
        type="button"
        onClick={() => {
          dialogRef.current?.showModal();
          setZoomed(true);
        }}
        aria-label="View image full size"
        className="relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-mist sm:aspect-video"
      >
        {valid.map((image, i) => (
          <CoverImage
            key={`${image.url}-${i}`}
            src={image.url}
            alt={i === index ? alt : ""}
            sizes="(max-width: 1500px) 120vw, 1800px"
            className={`object-cover transition-opacity duration-700 ${i === index ? "" : "opacity-0"}`}
            eager={i === 0}
          />
        ))}
      </button>

      {current.caption && (
        <figcaption className="mt-3 text-sm text-soft">{current.caption}</figcaption>
      )}

      {count > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto p-1">
          {valid.map((image, i) => (
            <button
              key={`${image.url}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${count}`}
              aria-current={i === index}
              className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded bg-mist ${
                i === index ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100"
              }`}
            >
              <CoverImage src={image.url} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={() => dialogRef.current?.close()}
        onClose={() => setZoomed(false)}
        className="m-auto max-h-none max-w-none bg-transparent backdrop:bg-ink/90"
      >
        <button
          type="button"
          className="fixed top-4 right-4 min-h-11 cursor-pointer rounded-md bg-white px-4 text-ink"
        >
          Close
        </button>
        {/* Full-resolution original, so it bypasses the image optimizer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={formatImageUrl(current.url)}
          alt={alt}
          loading="lazy"
          className="max-h-[84vh] max-w-[94vw] object-contain"
        />
      </dialog>
    </figure>
  );
}
