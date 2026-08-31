"use client";

import React from "react";

export function AnimatedGridBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* 1. Primary Moving Technical Grid Layer */}
      <div className="absolute inset-0 bg-tech-grid opacity-90 animate-grid-drift" />

      {/* 2. Secondary Glowing Matrix Intersections */}
      <div className="absolute inset-0 bg-dot-matrix opacity-70 animate-grid-drift" />

      {/* 3. Ambient Drifting Glowing Orbs */}
      <div className="absolute top-[-10%] left-[25%] w-[650px] h-[650px] rounded-full bg-[#f59e0b]/10 blur-[130px] animate-orb-drift-1" />
      <div className="absolute top-[45%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#38bdf8]/8 blur-[140px] animate-orb-drift-2" />
      <div className="absolute bottom-[-10%] left-[10%] w-[600px] h-[600px] rounded-full bg-[#f59e0b]/8 blur-[140px] animate-orb-drift-1" />

      {/* 4. Subtle Vignette for depth while keeping grid clearly visible */}
      <div className="absolute inset-0 bg-radial-vignette opacity-80" />
    </div>
  );
}
