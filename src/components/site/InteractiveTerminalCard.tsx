"use client";

import React, { useState } from "react";
import {
  Briefcase,
  ShieldCheck,
  GraduationCap,
  Activity,
  Terminal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Cpu,
  CheckCircle2,
} from "lucide-react";

interface InteractiveTerminalCardProps {
  profile: any;
  stats: {
    totalProjectsDisplay: string;
    totalCategoriesCount: number;
  };
}

export function InteractiveTerminalCard({
  profile,
  stats,
}: InteractiveTerminalCardProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [diagnosticMode, setDiagnosticMode] = useState(false);

  if (!isOpen) {
    return (
      <div className="flex items-center justify-end">
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#13161c] border border-[#232936] hover:border-[#f59e0b]/50 text-xs font-mono text-[#8b9bb4] hover:text-[#f0f3f6] shadow-xl transition-all group animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <Terminal className="w-3.5 h-3.5 text-[#f59e0b]" />
          <span>Restore engineer_status.sys</span>
          <RotateCcw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform text-[#64748b]" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`bg-[#13161c]/95 border border-[#232936] rounded-xl shadow-2xl backdrop-blur-sm relative overflow-hidden transition-all duration-300 ${
        isMinimized ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#f59e0b]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Terminal Window Header */}
      <div
        className={`flex items-center justify-between text-[11px] font-mono text-[#7e8eab] ${
          isMinimized ? "" : "pb-4 mb-4 border-b border-[#232936]"
        }`}
      >
        {/* Interactive Window Control Buttons */}
        <div className="flex items-center gap-2">
          {/* Red: Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            title="Close Terminal Window"
            aria-label="Close"
            className="w-3 h-3 rounded-full bg-red-500/90 hover:bg-red-600 flex items-center justify-center text-black opacity-90 hover:opacity-100 transition-all cursor-pointer group"
          >
            <span className="text-[8px] font-bold hidden group-hover:block leading-none">
              ×
            </span>
          </button>

          {/* Yellow: Minimize Button */}
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? "Expand Terminal" : "Minimize Terminal"}
            aria-label="Minimize"
            className="w-3 h-3 rounded-full bg-amber-500/90 hover:bg-amber-600 flex items-center justify-center text-black opacity-90 hover:opacity-100 transition-all cursor-pointer group"
          >
            <span className="text-[8px] font-bold hidden group-hover:block leading-none">
              −
            </span>
          </button>

          {/* Green: Diagnostic / Maximize Toggle */}
          <button
            onClick={() => {
              if (isMinimized) setIsMinimized(false);
              setDiagnosticMode(!diagnosticMode);
            }}
            title="Toggle Live Telemetry Diagnostics"
            aria-label="Diagnostic Mode"
            className="w-3 h-3 rounded-full bg-emerald-500/90 hover:bg-emerald-600 flex items-center justify-center text-black opacity-90 hover:opacity-100 transition-all cursor-pointer group"
          >
            <span className="text-[8px] font-bold hidden group-hover:block leading-none">
              +
            </span>
          </button>

          <span className="ml-2 text-[#cbd5e1] font-mono font-medium">
            engineer_status.sys
          </span>
        </div>

        {/* Live Status Indicator */}
        <div className="flex items-center gap-2">
          {diagnosticMode && (
            <span className="hidden sm:inline text-[10px] text-[#f59e0b] bg-[#171b24] px-2 py-0.5 rounded border border-[#2d3748]">
              DIAGNOSTIC_MODE
            </span>
          )}
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <Activity className="w-3 h-3 animate-pulse" />
            <span>ONLINE</span>
          </span>
          {isMinimized && (
            <button
              onClick={() => setIsMinimized(false)}
              className="p-1 hover:bg-[#171b24] rounded text-[#cbd5e1] transition-colors ml-1"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal Content Body */}
      {!isMinimized && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Normal Mode vs Diagnostic Matrix Mode */}
          {diagnosticMode ? (
            /* Live Diagnostics Matrix View */
            <div className="p-3.5 rounded-lg bg-[#0d0f12] border border-[#232936] font-mono text-[11px] space-y-2 text-[#94a3b8]">
              <div className="text-[#f59e0b] font-semibold flex items-center justify-between pb-1 border-b border-[#1f2633]">
                <span>&gt; RUNNING HARDWARE_TELEMETRY.EXE</span>
                <span className="text-[10px] text-emerald-400">STATUS: OK</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#cbd5e1]">[PLC] Mitsubishi Q-Series & Omron:</span>
                <span className="text-emerald-400">CONNECTED (Modbus TCP)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#cbd5e1]">[AI] YOLOv8 Defect Classifier:</span>
                <span className="text-[#38bdf8]">ACTIVE (&lt;24ms)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#cbd5e1]">[VISION] Industrial OCR System:</span>
                <span className="text-emerald-400">SYNCED (0-1 escapes/wk)</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#cbd5e1]">[CLOUD] Microservices & Telemetry:</span>
                <span className="text-purple-400">100% OPERATIONAL</span>
              </div>
            </div>
          ) : (
            /* Standard Profile Matrix View */
            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded bg-[#171b24] border border-[#2d3748] text-[#f59e0b] shrink-0 mt-0.5">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#7e8eab]">Current Role</div>
                  <div className="font-semibold text-[#f0f3f6]">
                    {profile.currentRole || profile.title}
                  </div>
                  <div className="text-[#8b9bb4] text-[11px]">
                    {profile.currentCompany || "PT Samjin Indonesia (2024 – Present)"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded bg-[#171b24] border border-[#2d3748] text-[#38bdf8] shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#7e8eab]">Core Specialization</div>
                  <div className="font-semibold text-[#f0f3f6]">
                    {profile.specialization || "PLC, Vision AI & Industrial IoT"}
                  </div>
                  <div className="text-[#8b9bb4] text-[11px]">
                    BNSP Certified Automation & Cloud Computing
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded bg-[#171b24] border border-[#2d3748] text-[#a78bfa] shrink-0 mt-0.5">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#7e8eab]">Formal Education</div>
                  <div className="font-semibold text-[#f0f3f6]">
                    {profile.education || "B.Eng Automation Engineering"}
                  </div>
                  <div className="text-[#8b9bb4] text-[11px]">
                    {profile.educationDetail ||
                      "Politeknik Manufaktur Bandung (Cum Laude - 3.62)"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Metric Badges */}
          <div className="mt-5 pt-4 border-t border-[#232936] grid grid-cols-3 gap-2 text-center">
            <div className="bg-[#0d0f12] border border-[#232936] p-2.5 rounded-lg">
              <div className="text-base sm:text-lg font-bold font-mono text-[#f59e0b]">
                {stats.totalProjectsDisplay}
              </div>
              <div className="text-[10px] font-mono text-[#7e8eab] leading-tight">
                Case Studies
              </div>
            </div>
            <div className="bg-[#0d0f12] border border-[#232936] p-2.5 rounded-lg">
              <div className="text-base sm:text-lg font-bold font-mono text-[#38bdf8]">
                {stats.totalCategoriesCount}
              </div>
              <div className="text-[10px] font-mono text-[#7e8eab] leading-tight">
                Tech Pillars (IOT/PLC/WEB/AI)
              </div>
            </div>
            <div className="bg-[#0d0f12] border border-[#232936] p-2.5 rounded-lg">
              <div className="text-base sm:text-lg font-bold font-mono text-emerald-400">
                {profile.experienceYears || "2+ Yrs"}
              </div>
              <div className="text-[10px] font-mono text-[#7e8eab] leading-tight">
                Experience
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
