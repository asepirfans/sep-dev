import React from "react";
import Link from "next/link";
import { ArrowLeft, Terminal } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 bg-[#0d0f12] text-[#f0f3f6]">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-12 h-12 rounded-lg bg-[#171b24] border border-[#2d3748] flex items-center justify-center text-[#f59e0b] mx-auto">
          <Terminal className="w-6 h-6" />
        </div>

        <div>
          <span className="text-xs font-mono text-[#f59e0b] uppercase tracking-wider block mb-1">
            404 — Page Not Found
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#f0f3f6] mb-2">
            Signal Lost / Invalid Route
          </h1>
          <p className="text-sm text-[#8b9bb4]">
            The requested project or documentation page does not exist or has been relocated.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold text-xs transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
