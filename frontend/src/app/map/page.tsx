"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { mapService } from "@/services/mapService";
import { analyticsService } from "@/services/analyticsService";
import { MapIssueItem, MapHotspotItem, IssueCategory } from "@/types";
import {
  MapPin,
  Filter,
  Layers,
  Flame,
  Search,
  Sparkles,
  RefreshCw,
  ChevronRight,
  ShieldAlert,
  Info,
} from "lucide-react";
import CivicMap from "@/components/CivicMap";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";

export default function CivicMapPage() {
  const [issues, setIssues] = useState<MapIssueItem[]>([]);
  const [hotspots, setHotspots] = useState<MapHotspotItem[]>([]);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [selectedIssue, setSelectedIssue] = useState<MapIssueItem | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedCategory, selectedStatus, selectedSeverity]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [issuesData, hotspotsData, categoriesData] = await Promise.all([
        mapService.getIssues({
          category_id: selectedCategory || undefined,
          status: selectedStatus || undefined,
          severity: selectedSeverity || undefined,
        }),
        mapService.getHotspots(),
        analyticsService.getCategories(),
      ]);

      setIssues(issuesData || []);
      setHotspots(hotspotsData || []);
      setCategories(categoriesData || []);
    } catch (e) {
      console.error("Map data error", e);
      // Mock fallback data for demo
      setIssues([
        {
          id: "demo-inc-101",
          incident_number: "INC-2608-101",
          category_id: "pothole",
          category_name: "Pothole",
          category_code: "pothole",
          title: "Severe Crater Pothole on Linking Road Junction",
          lat: 19.0596,
          lng: 72.8295,
          address: "Linking Road, Bandra West, Mumbai",
          locality: "Bandra West",
          severity: "CRITICAL",
          severity_score: 88,
          priority_score: 92,
          status: "IN_PROGRESS",
          report_count: 4,
          image_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-inc-102",
          incident_number: "INC-2608-102",
          category_id: "open_drain",
          category_name: "Open Drain",
          category_code: "open_drain",
          title: "Uncovered Deep Stormwater Drain Gutter",
          lat: 19.1136,
          lng: 72.8697,
          address: "Andheri-Kurla Road, Chakala, Andheri East, Mumbai",
          locality: "Andheri East",
          severity: "CRITICAL",
          severity_score: 94,
          priority_score: 96,
          status: "ASSIGNED",
          report_count: 3,
          image_url: "https://images.unsplash.com/photo-1541888946425-d0fbb180c5f5?w=800&auto=format&fit=crop&q=80",
          created_at: new Date().toISOString(),
        },
        {
          id: "demo-inc-104",
          incident_number: "INC-2608-104",
          category_id: "water_leakage",
          category_name: "Water Leakage",
          category_code: "water_leakage",
          title: "Pressurized Water Distribution Pipe Burst",
          lat: 19.1197,
          lng: 72.9051,
          address: "Hiranandani Business Park Ave, Powai, Mumbai",
          locality: "Powai",
          severity: "HIGH",
          severity_score: 78,
          priority_score: 84,
          status: "VERIFICATION_PENDING",
          report_count: 5,
          image_url: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80",
          created_at: new Date().toISOString(),
        },
      ]);
      setHotspots([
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
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* Top Filter Bar */}
      <div className="border-b border-slate-800 bg-slate-950/90 px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-400" />
            <h1 className="text-base font-bold text-white tracking-tight">Civic Map Radar</h1>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {issues.length} Active Issues
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Severity Filter */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="VERIFICATION_PENDING">Verification Pending</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          {/* Hotspot Toggle */}
          <button
            type="button"
            onClick={() => setShowHotspots(!showHotspots)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors ${
              showHotspots
                ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                : "bg-slate-900 text-slate-400 border-slate-800"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Hotspots {showHotspots ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Map (Full / Left) + Side List (Right) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 relative overflow-hidden">
        {/* Map Container (8 cols on desktop) */}
        <div className="md:col-span-8 h-full relative">
          <CivicMap
            issues={issues}
            hotspots={hotspots}
            showHotspots={showHotspots}
            selectedIssueId={selectedIssue?.id}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            center={[19.0760, 72.8777]}
            zoom={12}
          />
        </div>

        {/* Side Panel (4 cols on desktop) */}
        <div className="md:col-span-4 h-full overflow-y-auto border-l border-slate-800 bg-slate-950 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Issue List ({issues.length})
            </h2>
            <span className="text-[11px] text-slate-500">Sorted by Severity</span>
          </div>

          <div className="space-y-3">
            {issues.map((issue) => {
              const isSelected = selectedIssue?.id === issue.id;
              return (
                <div
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? "border-blue-500 bg-blue-950/30 ring-1 ring-blue-500"
                      : "border-slate-800/80 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-blue-400 font-bold">{issue.incident_number}</span>
                    <SeverityBadge severity={issue.severity} score={issue.severity_score} showScore={true} />
                  </div>

                  <h3 className="text-xs font-bold text-white line-clamp-1">{issue.title}</h3>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate max-w-[180px]">{issue.locality || issue.address}</span>
                    <StatusBadge status={issue.status} />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] text-slate-500">
                    <span>{issue.report_count} citizen reports</span>
                    <Link
                      href={`/authority/incidents/${issue.id}`}
                      className="text-blue-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      Investigate <ChevronRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
