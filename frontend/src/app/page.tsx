"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Camera,
  Cpu,
  MapPin,
  GitMerge,
  Building,
  CheckCircle2,
  BarChart3,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  CheckCircle,
} from "lucide-react";
import { analyticsService } from "@/services/analyticsService";
import { AnalyticsOverview } from "@/types";

export default function LandingPage() {
  const [stats, setStats] = useState<{
    total_reports: number;
    resolved_incidents: number;
    active_incidents: number;
    avg_resolution_hours: number;
  }>({
    total_reports: 34,
    resolved_incidents: 14,
    active_incidents: 11,
    avg_resolution_hours: 28.4,
  });

  useEffect(() => {
    analyticsService
      .getOverview()
      .then((data) => {
        if (data) {
          setStats({
            total_reports: data.total_reports || 34,
            resolved_incidents: data.resolved_incidents || 14,
            active_incidents: data.active_incidents || 11,
            avg_resolution_hours: data.avg_resolution_hours || 28.4,
          });
        }
      })
      .catch(() => {});
  }, []);

  const pipelineSteps = [
    { icon: Camera, title: "1. Citizen Photo", desc: "Citizen captures photo of pothole, waste dump, or infrastructure damage via mobile." },
    { icon: Cpu, title: "2. AI Vision", desc: "Vision engine segments damage, generates bounding boxes, and estimates confidence & severity." },
    { icon: MapPin, title: "3. Spatial Geocoding", desc: "Interactive map and GPS pinpoints canonical coordinates with street-level address lookup." },
    { icon: GitMerge, title: "4. Duplicate Detection", desc: "Multi-factor clustering checks 200m radius to link duplicate submissions to 1 canonical incident." },
    { icon: Building, title: "5. Department Routing", desc: "Auto-routes issue to Roads, Sanitation, Electrical, Water, or Horticulture units." },
    { icon: ShieldCheck, title: "6. AI Verification", desc: "After-repair photo is compared against before-photo using computer vision before closure." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24 border-b border-slate-800/80 bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950/0 to-transparent pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-400 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Next-Gen AI Civic Intelligence & Resolution Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Turn civic problems into{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                verified civic action.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Report local issues with a photo. CivicFix leverages computer vision to identify, prioritize, duplicate-check, route, and verify resolution evidence with municipal authorities.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link
                href="/report"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 hover:scale-105 transition-all"
              >
                <Camera className="h-4 w-4" />
                Report an Issue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/map"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-7 py-3.5 text-sm font-semibold text-slate-200 hover:border-slate-700 hover:bg-slate-800 hover:text-white transition-all"
              >
                <MapPin className="h-4 w-4 text-blue-400" />
                Explore Civic Map
              </Link>
            </div>
          </div>

          {/* Real-time Demo Statistics Bar */}
          <div className="mt-16 max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md shadow-2xl">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 text-center">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Reports
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono mt-1 block">
                {stats.total_reports}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Live demo submissions</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 text-center">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Active Incidents
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono mt-1 block">
                {stats.active_incidents}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Under municipal triage</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 text-center">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Verified Resolved
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono mt-1 block">
                {stats.resolved_incidents}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">AI visual confirmation</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 text-center">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Avg Resolution Time
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-blue-400 font-mono mt-1 block">
                {stats.avg_resolution_hours}h
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Department turnaround</span>
            </div>
          </div>
        </div>
      </section>

      {/* End-to-End Pipeline Visualization */}
      <section className="py-20 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
              End-To-End Architecture
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              How Civic Intelligence Works
            </h2>
            <p className="text-sm text-slate-400">
              Transforming fragmented complaints into an automated, transparent resolution pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pipelineSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-3 hover:border-blue-500/40 hover:bg-slate-900/80 transition-all group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="py-20 border-t border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-lg bg-purple-500/10 border border-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-400">
                <ShieldAlert className="h-3.5 w-3.5" /> Authority Command Center
              </div>
              <h2 className="text-3xl font-bold text-white tracking-tight leading-tight">
                Incident Triage with AI Priority Rankings
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Municipal officers don&apos;t just receive an unorganized inbox. CivicFix automatically calculates dynamic severity & priority scores considering traffic density, historical aging, and duplicate citizen report volume.
              </p>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-white block">Incident vs Report Separation</strong>
                    <span className="text-xs text-slate-400">10 citizens reporting the same pothole are automatically linked to 1 canonical incident.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-white block">Automated Department Routing</strong>
                    <span className="text-xs text-slate-400">Instant routing to Roads, Sanitation, Electrical, Water, or Horticulture teams.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-white block">Before vs After AI Verification</strong>
                    <span className="text-xs text-slate-400">Ensures repairs are visually validated by computer vision before closing tickets.</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/authority"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  View Authority Command Center →
                </Link>
              </div>
            </div>

            {/* Simulated UI Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-white">Live Authority Priority Queue</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                  11 Active Tickets
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-rose-500/30 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-rose-400 font-bold">INC-2608-101 · PRIORITY 92/100</span>
                    <div className="font-bold text-white">Severe Crater Pothole on Linking Road</div>
                    <div className="text-[11px] text-slate-400">Roads Dept · 4 citizen reports linked</div>
                  </div>
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-1 rounded font-bold">CRITICAL</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-amber-400 font-bold">INC-2608-104 · PRIORITY 84/100</span>
                    <div className="font-bold text-white">Pressurized Water Distribution Pipe Burst</div>
                    <div className="text-[11px] text-slate-400">Water Dept · Verification Pending</div>
                  </div>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded font-bold">VERIFY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Callout Banner */}
      <section className="py-16 bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border-t border-slate-800">
        <div className="mx-auto max-w-5xl px-4 text-center space-y-4">
          <h3 className="text-2xl font-bold text-white">Ready to test the complete civic workflow?</h3>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Switch between Citizen and Authority perspectives with 1 click to test the full lifecycle from image upload to verified closure.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/report"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shadow-md shadow-blue-600/25"
            >
              Start Citizen Report
            </Link>
            <Link
              href="/authority"
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-purple-500 shadow-md shadow-purple-600/25"
            >
              Open Authority Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
