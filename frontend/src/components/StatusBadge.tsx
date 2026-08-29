import React from "react";
import { IssueStatus } from "@/types";
import { getStatusBadgeInfo } from "@/lib/utils";

interface StatusBadgeProps {
  status: IssueStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const info = getStatusBadgeInfo(status);

  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium border ${info.bg} ${info.border} ${info.color}`}
    >
      {info.label}
    </span>
  );
}
