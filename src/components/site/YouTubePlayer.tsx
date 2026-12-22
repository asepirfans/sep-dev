interface YouTubePlayerProps {
  id: string;
  /** Shorts are upright. */
  upright: boolean;
  title: string;
}

/** The YouTube player, in the shape of the video. */
export function YouTubePlayer({ id, upright, title }: YouTubePlayerProps) {
  return (
    <div id="video" className="scroll-mt-24 overflow-hidden rounded-2xl bg-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`}
        title={`Video of ${title}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className={`mx-auto block ${upright ? "aspect-[9/16] w-full sm:h-[80svh] sm:w-auto" : "aspect-video w-full"}`}
      />
    </div>
  );
}
