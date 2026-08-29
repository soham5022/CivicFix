import React from "react";
import { SeverityLevel } from "@/types";
import { getSeverityBadgeInfo } from "@/lib/utils";

interface SeverityBadgeProps {
  severity: SeverityLevel;
  score?: number;
  showScore?: boolean;
}

export default function SeverityBadge({ severity, score, showScore = false }: SeverityBadgeProps) {
  const info = getSeverityBadgeInfo(severity);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${info.bg} ${info.color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${info.dot}`} />
      <span>{info.label}</span>
      {showScore && score !== undefined && (
        <span className="opacity-80 text-[10px] font-mono">({score})</span>
      )}
    </span>
  );
}
