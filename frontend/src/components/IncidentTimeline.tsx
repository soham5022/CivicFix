import React from "react";
import { StatusHistory } from "@/types";
import { format } from "date-fns";
import { CheckCircle2, Clock, AlertCircle, ShieldCheck, UserCheck, Wrench } from "lucide-react";
import { getStatusBadgeInfo } from "@/lib/utils";
import { IssueStatus } from "@/types";

interface IncidentTimelineProps {
  history: StatusHistory[];
  currentStatus: IssueStatus;
}

export default function IncidentTimeline({ history, currentStatus }: IncidentTimelineProps) {
  const getIconForStatus = (statusStr: string) => {
    switch (statusStr) {
      case "SUBMITTED":
        return AlertCircle;
      case "ASSIGNED":
        return UserCheck;
      case "IN_PROGRESS":
        return Wrench;
      case "VERIFICATION_PENDING":
        return Clock;
      case "RESOLVED":
      case "CLOSED":
        return CheckCircle2;
      default:
        return ShieldCheck;
    }
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {history.map((event, eventIdx) => {
          const Icon = getIconForStatus(event.to_status);
          const statusInfo = getStatusBadgeInfo(event.to_status as IssueStatus);
          const isLast = eventIdx === history.length - 1;

          let formattedDate = "";
          try {
            formattedDate = format(new Date(event.created_at), "MMM d, yyyy · h:mm a");
          } catch {
            formattedDate = event.created_at;
          }

          return (
            <li key={event.id || eventIdx}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-800"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex items-start space-x-3">
                  <div className="relative">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border ${statusInfo.bg} ${statusInfo.border} ${statusInfo.color}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-white flex items-center gap-2">
                        <span>{statusInfo.label}</span>
                        {event.changed_by_name && (
                          <span className="text-xs text-slate-400 font-normal">
                            by <strong className="text-slate-300">{event.changed_by_name}</strong>
                          </span>
                        )}
                      </div>
                      <time className="text-xs text-slate-400">{formattedDate}</time>
                    </div>
                    {event.note && (
                      <div className="mt-1.5 text-xs text-slate-300 rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                        {event.note}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
