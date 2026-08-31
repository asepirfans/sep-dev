"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, X } from "lucide-react";
import { formatImageUrl } from "@/lib/utils/image";

interface ProjectImageCarouselProps {
  images: Array<{
    url: string;
    caption?: string | null;
    altText?: string | null;
  }>;
  title: string;
}

export function ProjectImageCarousel({ images, title }: ProjectImageCarouselProps) {
  // Filter out any empty URLs and format Google Drive links
  const validImages = images
    .filter((img) => img && img.url && img.url.trim() !== "")
    .map((img) => ({
      ...img,
      url: formatImageUrl(img.url),
    }));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // If no images provided
  if (validImages.length === 0) {
    return null;
  }

  // Auto-play slideshow every 4.5 seconds (pauses on hover or when lightbox is open)
  useEffect(() => {
    if (isPaused || lightboxOpen || validImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % validImages.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused, lightboxOpen, validImages.length]);

  // Handle escape key to close lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxOpen) {
        setLightboxOpen(false);
      }
      if (e.key === "ArrowLeft" && lightboxOpen) {
        handlePrev();
      }
      if (e.key === "ArrowRight" && lightboxOpen) {
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  const handlePrev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? validImages.length - 1 : prevIndex - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % validImages.length);
  };

  // Touch Swipe handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const currentImage = validImages[currentIndex];

  return (
    <>
      <div
        className="mb-10 rounded-xl overflow-hidden border border-[#232936] bg-[#0d0f12] shadow-2xl relative group select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slide Image Container - 100% Uncropped with object-contain */}
        <div className="relative w-full h-[280px] sm:h-[400px] md:h-[480px] bg-[#07090c] overflow-hidden flex items-center justify-center">
          {validImages.map((img, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out flex items-center justify-center ${
                idx === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Subtle ambient blurred background glow */}
              <img
                src={img.url}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-110 pointer-events-none"
              />

              {/* Crisp 100% Uncropped Image */}
              <img
                src={img.url}
                alt={img.altText || `${title} slide ${idx + 1}`}
                onClick={() => setLightboxOpen(true)}
                className="relative z-10 w-full h-full object-contain p-2 sm:p-4 cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.01]"
                loading={idx === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}

          {/* Top Controls: Counter Badge & Expand Fullscreen Button */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              title="Click to expand full resolution image"
              className="px-2.5 py-1 rounded-full bg-[#0d0f12]/85 hover:bg-[#1a2333] backdrop-blur-md border border-[#232936] text-[11px] font-mono text-[#cbd5e1] hover:text-[#f59e0b] flex items-center gap-1.5 shadow-lg transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Full View</span>
            </button>

            <div className="px-2.5 py-1 rounded-full bg-[#0d0f12]/85 backdrop-blur-md border border-[#232936] text-[11px] font-mono text-[#cbd5e1] flex items-center gap-1.5 shadow-lg">
              <ImageIcon className="w-3 h-3 text-[#f59e0b]" />
              <span>
                {currentIndex + 1} / {validImages.length}
              </span>
            </div>
          </div>

          {/* Previous Navigation Button */}
          {validImages.length > 1 && (
            <button
              onClick={handlePrev}
              aria-label="Previous Slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0d0f12]/80 hover:bg-[#0d0f12] border border-[#232936] text-white flex items-center justify-center opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Next Navigation Button */}
          {validImages.length > 1 && (
            <button
              onClick={handleNext}
              aria-label="Next Slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0d0f12]/80 hover:bg-[#0d0f12] border border-[#232936] text-white flex items-center justify-center opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Footer Navigation Bar with Dots and Caption */}
        <div className="p-3 bg-[#0d0f12] border-t border-[#232936] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="text-xs font-mono text-[#8b9bb4] truncate max-w-full">
            {currentImage.caption || `${title} — Gallery Image (${currentIndex + 1} of ${validImages.length})`}
          </div>

          {/* Clickable Navigation Dots */}
          {validImages.length > 1 && (
            <div className="flex items-center gap-1.5">
              {validImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex
                      ? "w-6 bg-[#f59e0b]"
                      : "w-2 bg-[#2d3748] hover:bg-[#4a5568]"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200">
          {/* Lightbox Topbar */}
          <div className="w-full flex items-center justify-between text-xs font-mono text-[#cbd5e1] pb-3 border-b border-[#232936]">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#f59e0b]" />
              <span className="font-bold text-sm text-[#f0f3f6]">{title}</span>
              <span className="text-[#64748b]">
                ({currentIndex + 1} of {validImages.length})
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-1.5 rounded-lg bg-[#171b24] hover:bg-[#232936] text-[#cbd5e1] hover:text-white border border-[#2d3748] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span className="text-xs font-mono">Close (ESC)</span>
            </button>
          </div>

          {/* Lightbox Image Container */}
          <div className="relative flex-1 w-full max-h-[82vh] flex items-center justify-center my-auto p-2">
            <img
              src={currentImage.url}
              alt={currentImage.altText || title}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none"
            />

            {/* Lightbox Prev Button */}
            {validImages.length > 1 && (
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0d0f12]/80 hover:bg-[#0d0f12] border border-[#232936] text-white flex items-center justify-center transition-all shadow-xl hover:scale-110 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Lightbox Next Button */}
            {validImages.length > 1 && (
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0d0f12]/80 hover:bg-[#0d0f12] border border-[#232936] text-white flex items-center justify-center transition-all shadow-xl hover:scale-110 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Lightbox Caption */}
          {currentImage.caption && (
            <div className="text-xs font-mono text-[#cbd5e1] text-center pt-2 max-w-2xl truncate">
              {currentImage.caption}
            </div>
          )}
        </div>
      )}
    </>
  );
}
