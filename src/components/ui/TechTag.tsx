import React from "react";

interface TechTagProps {
  name: string;
  className?: string;
}

export function TechTag({ name, className = "" }: TechTagProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium tracking-tight bg-[#161b24] text-[#94a3b8] border border-[#232936] hover:border-[#3b455b] hover:text-[#e2e8f0] transition-colors ${className}`}
    >
      {name}
    </span>
  );
}
