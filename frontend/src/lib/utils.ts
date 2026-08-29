import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { IssueStatus, SeverityLevel, PriorityLevel } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

export function getStatusBadgeInfo(status: IssueStatus): { label: string; color: string; bg: string; border: string } {
  switch (status) {
    case "SUBMITTED":
      return { label: "Submitted", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" };
    case "UNDER_REVIEW":
      return { label: "Under Review", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" };
    case "ASSIGNED":
      return { label: "Assigned", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30" };
    case "IN_PROGRESS":
      return { label: "In Progress", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30" };
    case "RESOLUTION_PENDING":
      return { label: "Resolution Pending", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30" };
    case "VERIFICATION_PENDING":
      return { label: "AI Verification Pending", color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/30" };
    case "RESOLVED":
      return { label: "Resolved", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" };
    case "CLOSED":
      return { label: "Closed", color: "text-emerald-300", bg: "bg-emerald-600/20", border: "border-emerald-500/40" };
    case "REJECTED":
      return { label: "Rejected", color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/30" };
    default:
      return { label: status, color: "text-slate-400", bg: "bg-slate-500/10", border: "border-slate-500/30" };
  }
}

export function getSeverityBadgeInfo(severity: SeverityLevel): { label: string; color: string; bg: string; dot: string } {
  switch (severity) {
    case "CRITICAL":
      return { label: "Critical", color: "text-rose-400", bg: "bg-rose-500/15 border-rose-500/40", dot: "bg-rose-500" };
    case "HIGH":
      return { label: "High", color: "text-orange-400", bg: "bg-orange-500/15 border-orange-500/40", dot: "bg-orange-500" };
    case "MEDIUM":
      return { label: "Medium", color: "text-amber-400", bg: "bg-amber-500/15 border-amber-500/40", dot: "bg-amber-500" };
    case "LOW":
      return { label: "Low", color: "text-emerald-400", bg: "bg-emerald-500/15 border-emerald-500/40", dot: "bg-emerald-500" };
    default:
      return { label: severity, color: "text-slate-400", bg: "bg-slate-500/15 border-slate-500/40", dot: "bg-slate-500" };
  }
}

export function getPriorityBadgeInfo(priority: PriorityLevel): { label: string; color: string; bg: string } {
  switch (priority) {
    case "CRITICAL":
      return { label: "P1 - Urgent", color: "text-rose-300", bg: "bg-rose-950/80 border border-rose-500/50" };
    case "HIGH":
      return { label: "P2 - High", color: "text-amber-300", bg: "bg-amber-950/80 border border-amber-500/50" };
    case "MEDIUM":
      return { label: "P3 - Standard", color: "text-blue-300", bg: "bg-blue-950/80 border border-blue-500/50" };
    case "LOW":
      return { label: "P4 - Low", color: "text-slate-300", bg: "bg-slate-900/80 border border-slate-700" };
    default:
      return { label: priority, color: "text-slate-300", bg: "bg-slate-900 border border-slate-700" };
  }
}
