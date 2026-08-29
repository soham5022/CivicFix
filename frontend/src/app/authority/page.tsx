"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { analyticsService } from "@/services/analyticsService";
import { incidentsService } from "@/services/incidentsService";
import { mapService } from "@/services/mapService";
import { AnalyticsOverview, Incident, MapIssueItem } from "@/types";
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Building,
  ArrowRight,
  TrendingUp,
  Flame,
  Search,
  Sparkles,
  Users,
  ChevronRight,
  Layers,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";
import PriorityBadge from "@/components/PriorityBadge";
import CivicMap from "@/components/CivicMap";
import { CardSkeleton } from "@/components/LoadingSkeleton";

export default function AuthorityCommandCenter() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [priorityQueue, setPriorityQueue] = useState<Incident[]>([]);
  const [mapIssues, setMapIssues] = useState<MapIssueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewData, incidentsData, mapData] = await Promise.all([
        analyticsService.getOverview(),
        incidentsService.getIncidents({ sort_by: "priority", order: "desc", limit: 6 }),
        mapService.getIssues(),
      ]);

      setOverview(overviewData);
      setPriorityQueue(incidentsData || []);
      setMapIssues(mapData || []);
    } catch (e) {
      console.error("Authority dashboard load failed", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-semibold mb-1">
            <ShieldAlert className="h-3.5 w-3.5" /> Authority Operations & Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Municipal Incident Triage Hub
          </h1>
          <p className="text-xs text-slate-400">
            Real-time civic intelligence, automated priority queues, and AI-assisted dispatching.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/authority/incidents"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-all"
          >
            <Layers className="h-4 w-4 text-purple-400" />
            Manage All Incidents
          </Link>
          <Link
            href="/authority/analytics"
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-500 shadow-md shadow-purple-600/25 transition-all"
          >
            <TrendingUp className="h-4 w-4" />
            View Analytics
          </Link>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Open Issues</span>
          <div className="text-2xl font-extrabold text-white font-mono">{overview?.active_incidents || 11}</div>
          <span className="text-[10px] text-slate-500 block">Active municipal tickets</span>
        </div>

        <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-1">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">Critical Issues</span>
          <div className="text-2xl font-extrabold text-rose-400 font-mono">{overview?.critical_incidents || 4}</div>
          <span className="text-[10px] text-rose-300/70 block">Immediate safety hazards</span>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-950/20 space-y-1">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Unassigned</span>
          <div className="text-2xl font-extrabold text-amber-400 font-mono">{overview?.unassigned_incidents || 3}</div>
          <span className="text-[10px] text-amber-300/70 block">Pending unit routing</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">In Progress</span>
          <div className="text-2xl font-extrabold text-cyan-400 font-mono">4</div>
          <span className="text-[10px] text-slate-500 block">Field crews deployed</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Verified Resolved</span>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">{overview?.resolved_incidents || 14}</div>
          <span className="text-[10px] text-slate-500 block">AI-confirmed repairs</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">Avg Turnaround</span>
          <div className="text-2xl font-extrabold text-blue-400 font-mono">{overview?.avg_resolution_hours || 28.4}h</div>
          <span className="text-[10px] text-slate-500 block">Mean resolution time</span>
        </div>
      </div>

      {/* Main Grid: Priority Incident Queue (7 cols) + Live Map & Hotspots (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Priority Incident Queue (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                AI Ranked Priority Queue
              </h2>
              <p className="text-xs text-slate-400">
                Sorted dynamically by severity weight, citizen volume, aging hours, and transit risk.
              </p>
            </div>
            <Link
              href="/authority/incidents"
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1"
            >
              Full Incident Table →
            </Link>
          </div>

          <div className="space-y-3">
            {priorityQueue.map((inc) => (
              <Link
                key={inc.id}
                href={`/authority/incidents/${inc.id}`}
                className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:border-purple-500/50 hover:bg-slate-900 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                    {inc.thumbnail_url ? (
                      <img src={inc.thumbnail_url} alt="Thumbnail" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-slate-600">No Image</div>
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-purple-400 font-bold">{inc.incident_number}</span>
                      <PriorityBadge priority={inc.priority_level} score={inc.priority_score} showScore={true} />
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <h3 className="text-xs font-bold text-white group-hover:text-purple-300 truncate">
                      {inc.title}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{inc.locality || inc.address}</span>
                      <span>·</span>
                      <span className="text-purple-300">{inc.department_name || "Unassigned"}</span>
                      <span>·</span>
                      <span className="text-blue-400 font-semibold">{inc.report_count} reports linked</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex sm:flex-col items-end gap-1.5">
                  <StatusBadge status={inc.status} />
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    Investigate <ChevronRight className="h-3 w-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Live Operations Map & Hotspots (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Flame className="h-4 w-4 text-rose-400" />
              Live Hotspots & Area Radar
            </h2>
            <p className="text-xs text-slate-400">Spatial cluster detection within 450m radius.</p>
          </div>

          <div className="h-[360px] rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
            <CivicMap
              issues={mapIssues}
              hotspots={overview?.hotspots || []}
              showHotspots={true}
              center={[19.0760, 72.8777]}
              zoom={12}
            />
          </div>

          {/* Hotspots Card */}
          {overview?.hotspots && overview.hotspots.length > 0 && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4 space-y-2">
              <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <Flame className="h-4 w-4" /> Hotspot Alert: {overview.hotspots[0].name}
              </span>
              <p className="text-xs text-slate-300">{overview.hotspots[0].explanation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
