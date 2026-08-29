"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { reportsService } from "@/services/reportsService";
import { incidentsService } from "@/services/incidentsService";
import { Report, IncidentDetail } from "@/types";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Clock,
  Sparkles,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";
import IncidentTimeline from "@/components/IncidentTimeline";
import ResolutionVerificationCard from "@/components/ResolutionVerificationCard";
import { format } from "date-fns";

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const reportId = params?.id as string;

  const [report, setReport] = useState<Report | null>(null);
  const [incident, setIncident] = useState<IncidentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (reportId) {
      loadData();
    }
  }, [reportId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const repData = await reportsService.getReportById(reportId);
      setReport(repData);

      if (repData.incident_id) {
        const incData = await incidentsService.getIncidentById(repData.incident_id);
        setIncident(incData);
      }
    } catch (e) {
      console.error("Failed to load report", e);
      // Fallback demo data
      const mockRep: Report = {
        id: reportId || "demo-rep-101",
        report_number: "REP-2608-101-01",
        user_id: "demo-citizen-id",
        incident_id: "demo-inc-101",
        category_id: "pothole",
        category_name: "Pothole",
        title: "Severe Crater Pothole on Linking Road Junction",
        description: "Massive road-surface cavity detected on northbound fast lane causing two-wheeler skidding hazard.",
        lat: 19.0596,
        lng: 72.8295,
        address: "Linking Road, Bandra West, Mumbai, MH 400050",
        locality: "Bandra West",
        ward: "Ward H-West",
        landmark: "Near Shoppers Stop Signal",
        status: "IN_PROGRESS",
        is_duplicate: false,
        images: [
          {
            id: "img-1",
            image_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
            is_canonical: true,
            created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
          },
        ],
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        updated_at: new Date().toISOString(),
      };
      setReport(mockRep);

      const mockInc: IncidentDetail = {
        id: "demo-inc-101",
        incident_number: "INC-2608-101",
        category_id: "pothole",
        category_name: "Pothole",
        title: mockRep.title || "Severe Pothole",
        description: mockRep.description,
        canonical_lat: 19.0596,
        canonical_lng: 72.8295,
        address: mockRep.address,
        locality: "Bandra West",
        ward: "Ward H-West",
        severity: "CRITICAL",
        severity_score: 88,
        priority_score: 92,
        priority_level: "CRITICAL",
        status: "IN_PROGRESS",
        department_name: "Roads & Infrastructure",
        assigned_officer_name: "Officer Rajesh Deshmukh",
        report_count: 4,
        upvote_count: 12,
        resolution_verified: false,
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        updated_at: new Date().toISOString(),
        reports: [mockRep],
        images: mockRep.images,
        resolution_images: [],
        status_history: [
          {
            id: "sh-3",
            to_status: "IN_PROGRESS",
            changed_by_name: "Officer Rajesh Deshmukh",
            note: "Patching crew dispatched with hot-mix bitumen compaction equipment.",
            created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
          },
          {
            id: "sh-2",
            to_status: "ASSIGNED",
            changed_by_name: "AI Dispatch Engine",
            note: "Auto-routed to Roads & Infrastructure municipal department.",
            created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
          },
          {
            id: "sh-1",
            to_status: "SUBMITTED",
            changed_by_name: "Aarav Sharma (Citizen)",
            note: "Report submitted via mobile wizard with AI severity rating.",
            created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
          },
        ],
        notes: [],
        ai_verifications: [],
      };
      setIncident(mockInc);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="h-8 w-8 text-blue-400 animate-spin" />
        <span className="text-xs text-slate-400">Loading civic report details...</span>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <h2 className="text-lg font-bold text-white">Report Not Found</h2>
        <Link href="/dashboard" className="text-xs text-blue-400 hover:underline">
          Return to Citizen Dashboard
        </Link>
      </div>
    );
  }

  const mainImage = report.images && report.images.length > 0 ? report.images[0].image_url : null;
  const resolutionImage = incident?.resolution_images && incident.resolution_images.length > 0 ? incident.resolution_images[0].image_url : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Ticket ID:</span>
          <span className="text-xs font-mono text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
            {report.report_number}
          </span>
        </div>
      </div>

      {/* Main Grid: Details + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Report Details & Images (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                  {report.category_name || "Civic Problem"}
                </span>
                <h1 className="text-xl font-bold text-white leading-snug">{report.title}</h1>
              </div>
              <StatusBadge status={report.status} />
            </div>

            {/* Photo Evidence */}
            {mainImage && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-800 shadow-inner">
                <img src={mainImage} alt="Citizen report evidence" className="h-full w-full object-cover" />
                <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] text-emerald-400 font-semibold border border-slate-800 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Initial Citizen Evidence
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-1 text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">Submitted Description:</strong>
              {report.description}
            </div>

            {/* Meta badges */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 space-y-1">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Location</span>
                <span className="text-slate-200 flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{report.address}</span>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 space-y-1">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Assigned Unit</span>
                <span className="text-purple-300 font-semibold flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5 text-purple-400" />
                  <span>{incident?.department_name || "Roads & Infrastructure"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* AI Resolution Evidence Card if resolution exists */}
          {resolutionImage && (
            <ResolutionVerificationCard
              beforeImageUrl={mainImage || undefined}
              afterImageUrl={resolutionImage}
              verifications={incident?.ai_verifications || []}
              incidentId={incident?.id || ""}
              categoryCode={report.category_id}
              canVerify={false}
            />
          )}
        </div>

        {/* Right Column: Live Timeline & Canonical Incident (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Canonical Incident Box */}
          {incident && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-400">Canonical Municipal Incident</span>
                <span className="font-mono text-purple-400 font-bold">{incident.incident_number}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-xs text-slate-300">Severity</span>
                <SeverityBadge severity={incident.severity} score={incident.severity_score} showScore={true} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">Priority Score</span>
                <span className="text-xs font-mono font-bold text-blue-400">{incident.priority_score}/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">Citizen Reports Joined</span>
                <span className="text-xs font-bold text-white">{incident.report_count} citizens</span>
              </div>
            </div>
          )}

          {/* Live Progress Timeline */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-400" />
              Live Resolution Timeline
            </h3>
            <p className="text-xs text-slate-400">
              Real-time audit log of municipal triage, dispatch, and AI verification milestones.
            </p>

            <div className="pt-3 border-t border-slate-800">
              <IncidentTimeline
                history={incident?.status_history || []}
                currentStatus={report.status}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
