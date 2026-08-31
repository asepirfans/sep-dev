import React from "react";
import { clsx } from "clsx";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "outline" | "accent" | "success" | "muted";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const base = "inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium tracking-wide transition-colors";
  
  const variants = {
    default: "bg-[#1e2433] text-[#cbd5e1] border border-[#2d3748]",
    outline: "bg-transparent text-[#94a3b8] border border-[#2d3748]",
    accent: "bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/30",
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
    muted: "bg-[#171b24] text-[#64748b] border border-[#232936]",
  };

  return <span className={clsx(base, variants[variant], className)}>{children}</span>;
}
