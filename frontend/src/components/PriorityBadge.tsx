import React from "react";
import { PriorityLevel } from "@/types";
import { getPriorityBadgeInfo } from "@/lib/utils";

interface PriorityBadgeProps {
  priority: PriorityLevel;
  score?: number;
  showScore?: boolean;
}

export default function PriorityBadge({ priority, score, showScore = false }: PriorityBadgeProps) {
  const info = getPriorityBadgeInfo(priority);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold ${info.bg} ${info.color}`}
    >
      <span>{info.label}</span>
      {showScore && score !== undefined && (
        <span className="opacity-80 text-[10px] font-mono">({score})</span>
      )}
    </span>
  );
}
