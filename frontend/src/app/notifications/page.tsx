"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { notificationsService } from "@/services/notificationsService";
import { Notification } from "@/types";
import {
  Bell,
  CheckCheck,
  Clock,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { format } from "date-fns";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await notificationsService.getNotifications();
      setNotifications(data || []);
    } catch (e) {
      console.error("Notifications load failed", e);
      // Demo fallback
      setNotifications([
        {
          id: "notif-1",
          user_id: "demo-citizen",
          report_id: "demo-rep-101",
          incident_id: "demo-inc-101",
          title: "Work Commenced on Linking Road Pothole",
          message: "Roads & Infrastructure team has dispatched a repair squad to repair the large asphalt cavity (INC-2608-101).",
          type: "status_change",
          is_read: false,
          created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
        },
        {
          id: "notif-2",
          user_id: "demo-citizen",
          report_id: "demo-rep-105",
          incident_id: "demo-inc-105",
          title: "Issue Verified & Resolved: Fallen Tree Cleared",
          message: "Arboriculture emergency squad cleared obstruction on Madam Cama Road. AI computer vision verified 96% surface restoration.",
          type: "resolution_verified",
          is_read: true,
          created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Bell className="h-6 w-6 text-blue-400" />
            Civic Notifications Hub
          </h1>
          <p className="text-xs text-slate-400">
            Real-time updates on your submitted reports, municipal dispatches, and AI verifications.
          </p>
        </div>

        {notifications.some((n) => !n.is_read) && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <CheckCheck className="h-4 w-4 text-blue-400" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 space-y-2">
            <RefreshCw className="h-6 w-6 text-blue-400 animate-spin" />
            <span className="text-xs text-slate-500">Checking notification feeds...</span>
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No Notifications Yet"
            description="You will receive alerts here when authorities review your complaints, deploy repair crews, or verify resolutions."
          />
        ) : (
          notifications.map((n) => {
            return (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  !n.is_read
                    ? "border-blue-500/40 bg-blue-950/20"
                    : "border-slate-800/80 bg-slate-900/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      !n.is_read
                        ? "bg-blue-600/20 text-blue-400 border-blue-500/30"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {n.type === "resolution_verified" ? (
                      <CheckCheck className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Bell className="h-4 w-4" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold text-white">{n.title}</h3>
                      {!n.is_read && (
                        <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-slate-500 block pt-1">
                      {format(new Date(n.created_at), "MMM d, yyyy · h:mm a")}
                    </span>
                  </div>
                </div>

                {n.report_id && (
                  <Link
                    href={`/reports/${n.report_id}`}
                    className="shrink-0 text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 self-center"
                  >
                    View Report <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
