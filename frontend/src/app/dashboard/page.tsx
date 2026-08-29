"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { reportsService } from "@/services/reportsService";
import { Report } from "@/types";
import {
  FilePlus2,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ChevronRight,
  Sparkles,
  Inbox,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";
import EmptyState from "@/components/EmptyState";
import { CardSkeleton } from "@/components/LoadingSkeleton";
import { format } from "date-fns";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await reportsService.getReports();
      setReports(data || []);
    } catch (e) {
      console.error("Failed to load reports", e);
      // Fallback sample reports for demo
      setReports([
        {
          id: "demo-rep-101",
          report_number: "REP-2608-101-01",
          user_id: "demo-citizen-id",
          incident_id: "demo-inc-101",
          category_id: "pothole",
          category_name: "Pothole",
          title: "Severe Crater Pothole on Linking Road Junction",
          description: "Massive cavity on northbound fast lane causing two-wheeler hazard.",
          lat: 19.0596,
          lng: 72.8295,
          address: "Linking Road, Bandra West, Mumbai",
          locality: "Bandra West",
          status: "IN_PROGRESS",
          is_duplicate: false,
          images: [
            {
              id: "img-1",
              image_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
              is_canonical: true,
              created_at: new Date().toISOString(),
            },
          ],
          created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "demo-rep-105",
          report_number: "REP-2608-105-01",
          user_id: "demo-citizen-id",
          incident_id: "demo-inc-105",
          category_id: "fallen_tree",
          category_name: "Fallen Tree",
          title: "Large Banyan Tree Branch Blocking Dual Carriageway",
          description: "Heavy bough collapsed across carriageway. Cleared by emergency crew.",
          lat: 18.9220,
          lng: 72.8347,
          address: "Madam Cama Road, Colaba, Mumbai",
          locality: "Colaba",
          status: "CLOSED",
          is_duplicate: false,
          images: [
            {
              id: "img-2",
              image_url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80",
              is_canonical: true,
              created_at: new Date().toISOString(),
            },
          ],
          created_at: new Date(Date.now() - 3600000 * 72).toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const totalCount = reports.length;
  const activeCount = reports.filter((r) => !["RESOLVED", "CLOSED", "REJECTED"].includes(r.status)).length;
  const resolvedCount = reports.filter((r) => ["RESOLVED", "CLOSED"].includes(r.status)).length;
  const pendingCount = reports.filter((r) => ["SUBMITTED", "UNDER_REVIEW"].includes(r.status)).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-semibold mb-1">
            <Sparkles className="h-3.5 w-3.5" /> Citizen Intelligence Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.full_name?.split(" ")[0] || "Citizen"}
          </h1>
          <p className="text-xs text-slate-400">
            Track your civic reports, check nearby municipal action, and submit new issues.
          </p>
        </div>

        <Link
          href="/report"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/25 transition-all"
        >
          <FilePlus2 className="h-4 w-4" />
          Report New Issue
        </Link>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            My Total Reports
          </span>
          <div className="text-3xl font-extrabold text-white font-mono">{totalCount}</div>
          <span className="text-[11px] text-slate-500 block">Submitted via CivicFix</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            In Progress
          </span>
          <div className="text-3xl font-extrabold text-cyan-400 font-mono">{activeCount}</div>
          <span className="text-[11px] text-slate-500 block">Assigned to municipal teams</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Verified Resolved
          </span>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">{resolvedCount}</div>
          <span className="text-[11px] text-slate-500 block">AI-confirmed restoration</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Under Review
          </span>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">{pendingCount}</div>
          <span className="text-[11px] text-slate-500 block">Pending triage & dispatch</span>
        </div>
      </div>

      {/* Recent Submissions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white tracking-tight">My Recent Civic Reports</h2>
          <Link href="/map" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
            View Public Map <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            title="No reports submitted yet"
            description="Your civic journey starts with your first report. Capture a photo of any broken road or streetlight to get started."
            actionLabel="Report an Issue"
            actionHref="/report"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((report) => {
              let formattedDate = "";
              try {
                formattedDate = format(new Date(report.created_at), "MMM d, yyyy · h:mm a");
              } catch {
                formattedDate = report.created_at;
              }

              const thumb = report.images && report.images.length > 0 ? report.images[0].image_url : null;

              return (
                <Link
                  key={report.id}
                  href={`/reports/${report.id}`}
                  className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-4 hover:border-blue-500/40 hover:bg-slate-900/80 transition-all shadow-lg flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                      {thumb ? (
                        <img src={thumb} alt={report.title || "Report"} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-slate-600">No Image</div>
                      )}
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-blue-400 font-semibold">{report.report_number}</span>
                        <StatusBadge status={report.status} />
                      </div>
                      <h3 className="text-xs font-bold text-white group-hover:text-blue-300 truncate">
                        {report.title || report.category_name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                        <MapPin className="h-3 w-3 text-slate-500 shrink-0" />
                        <span className="truncate">{report.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-800/80">
                    <span>Submitted: {formattedDate}</span>
                    <span className="text-blue-400 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Track Live Status <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
