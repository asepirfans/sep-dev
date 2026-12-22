"use client";

import { useEffect, useRef, useState } from "react";

interface ProjectVideoProps {
  src: string;
  poster: string;
  title: string;
}

/** Silent film that loops while it is on screen. */
export function ProjectVideo({ src, poster, title }: ProjectVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  /** Set once the visitor pauses, so scrolling does not start it again. */
  const stopped = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        // Browsers may refuse, for example in battery saver; the button still works
        else if (!stopped.current) video.play().catch(() => {});
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-mist">
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`Video tour of ${title}`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block aspect-video w-full"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute right-2 bottom-2 grid size-11 cursor-pointer place-items-center rounded-full bg-ink text-white sm:right-5 sm:bottom-5"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
        </svg>
      </button>
    </div>
  );
}
