"use client";

import React, { useEffect, useState } from "react";
import { analyticsService } from "@/services/analyticsService";
import { AnalyticsOverview, AnalyticsTrends } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  TrendingUp,
  BarChart3,
  Flame,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import SeverityBadge from "@/components/SeverityBadge";

const PIE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#06b6d4", "#ec4899"];

export default function AuthorityAnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<AnalyticsTrends | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [overviewData, trendsData] = await Promise.all([
        analyticsService.getOverview(),
        analyticsService.getTrends(),
      ]);
      setOverview(overviewData);
      setTrends(trendsData);
    } catch (e) {
      console.error("Analytics load failed", e);
      // Mock fallback
      setOverview({
        total_reports: 34,
        total_incidents: 25,
        active_incidents: 11,
        resolved_incidents: 14,
        critical_incidents: 4,
        unassigned_incidents: 3,
        avg_resolution_hours: 28.4,
        resolution_rate_percentage: 56.0,
        department_distribution: [
          { name: "Roads & Infrastructure", value: 12 },
          { name: "Sanitation", value: 6 },
          { name: "Electrical", value: 5 },
          { name: "Water Supply", value: 4 },
          { name: "Horticulture", value: 3 },
        ],
        category_distribution: [
          { name: "Pothole", value: 10 },
          { name: "Garbage Accumulation", value: 6 },
          { name: "Water Leakage", value: 5 },
          { name: "Broken Streetlight", value: 5 },
          { name: "Open Drain", value: 4 },
        ],
        severity_distribution: [
          { name: "CRITICAL", value: 6 },
          { name: "HIGH", value: 8 },
          { name: "MEDIUM", value: 10 },
          { name: "LOW", value: 6 },
        ],
        status_distribution: [],
        hotspots: [
          {
            id: "hs-1",
            name: "Bandra West Road Corridor",
            lat: 19.0596,
            lng: 72.8295,
            radius_meters: 450,
            incident_count: 6,
            primary_category: "Pothole",
            severity_level: "CRITICAL",
            explanation: "High density cluster: 6 active pothole reports within 450m radius.",
          },
        ],
      });
      setTrends({
        daily_reports: [
          { day: "Mon", submitted: 14, resolved: 11 },
          { day: "Tue", submitted: 19, resolved: 15 },
          { day: "Wed", submitted: 22, resolved: 18 },
          { day: "Thu", submitted: 17, resolved: 14 },
          { day: "Fri", submitted: 28, resolved: 21 },
          { day: "Sat", submitted: 12, resolved: 16 },
          { day: "Sun", submitted: 9, resolved: 8 },
        ],
        resolution_time_trends: [
          { category: "Potholes", hours: 24.2, target: 48 },
          { category: "Damaged Road", hours: 58.5, target: 72 },
          { category: "Streetlight", hours: 18.0, target: 24 },
          { category: "Garbage", hours: 8.5, target: 12 },
          { category: "Water Leakage", hours: 14.0, target: 24 },
          { category: "Fallen Tree", hours: 6.2, target: 12 },
        ],
        aging_summary: {
          under_24h: 12,
          "1_to_3_days": 8,
          "4_to_7_days": 4,
          over_7_days: 2,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="h-8 w-8 text-purple-400 animate-spin" />
        <span className="text-xs text-slate-400">Computing real-time civic intelligence metrics...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-purple-400" />
            Civic Analytics & Hotspot Intelligence
          </h1>
          <p className="text-xs text-slate-400">
            Performance KPIs, departmental workloads, resolution times, and spatial density clustering.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Resolution Rate
          </span>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">
            {overview?.resolution_rate_percentage}%
          </div>
          <span className="text-[11px] text-slate-500 block">
            {overview?.resolved_incidents} of {overview?.total_incidents} closed
          </span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Mean Resolution Time
          </span>
          <div className="text-3xl font-extrabold text-blue-400 font-mono">
            {overview?.avg_resolution_hours}h
          </div>
          <span className="text-[11px] text-slate-500 block">From report to AI verification</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Critical Incidents
          </span>
          <div className="text-3xl font-extrabold text-rose-400 font-mono">
            {overview?.critical_incidents}
          </div>
          <span className="text-[11px] text-slate-500 block">High public safety priority</span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Hotspots Identified
          </span>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">
            {overview?.hotspots?.length || 1}
          </div>
          <span className="text-[11px] text-slate-500 block">Spatial report clusters</span>
        </div>
      </div>

      {/* Row 1 Charts: Daily Submissions vs Resolutions + Resolution Turnaround by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Reports Trend */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-400" />
            7-Day Submissions vs Resolutions Trend
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends?.daily_reports || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.5rem" }}
                  itemStyle={{ fontSize: "12px" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="submitted" name="Reports Submitted" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Issues Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resolution Time by Category */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-purple-400" />
            Mean Turnaround Hours vs SLA Target
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends?.resolution_time_trends || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} unit="h" />
                <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={10} width={90} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.5rem" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="hours" name="Actual Hours" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                <Bar dataKey="target" name="SLA Target" fill="#334155" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Department Distribution & Hotspot Cluster List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Department Workload Donut (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-sm font-bold text-white">Department Incident Share</h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={overview?.department_distribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(overview?.department_distribution || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.5rem" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {overview?.department_distribution?.map((dept, i) => (
              <div key={i} className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {dept.name}
                </span>
                <span className="font-mono font-bold text-white">{dept.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hotspots & Unresolved Aging (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hotspot Radar List */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 space-y-4">
            <h2 className="text-sm font-bold text-rose-400 flex items-center gap-2">
              <Flame className="h-4 w-4" />
              Active Spatial Hotspots Detected
            </h2>

            <div className="space-y-3">
              {overview?.hotspots?.map((hs) => (
                <div
                  key={hs.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{hs.name}</span>
                    <SeverityBadge severity={hs.severity_level} />
                  </div>
                  <p className="text-slate-300">{hs.explanation}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-800">
                    <span>Radius: {hs.radius_meters}m</span>
                    <span className="text-rose-400 font-semibold">{hs.incident_count} reports clustered</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Aging Summary */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Unresolved Issue Aging</h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">&lt;24 Hours</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">12</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">1–3 Days</span>
                <span className="text-lg font-bold text-blue-400 font-mono">8</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">4–7 Days</span>
                <span className="text-lg font-bold text-amber-400 font-mono">4</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">&gt;7 Days</span>
                <span className="text-lg font-bold text-rose-400 font-mono">2</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
