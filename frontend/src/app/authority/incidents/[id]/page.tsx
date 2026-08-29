"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { incidentsService } from "@/services/incidentsService";
import { analyticsService } from "@/services/analyticsService";
import { aiService } from "@/services/aiService";
import { IncidentDetail, Department, IssueStatus, AIVerification } from "@/types";
import {
  ArrowLeft,
  MapPin,
  Building,
  UserCheck,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Upload,
  MessageSquare,
  ShieldCheck,
  Send,
  RefreshCw,
  Edit3,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";
import PriorityBadge from "@/components/PriorityBadge";
import IncidentTimeline from "@/components/IncidentTimeline";
import ResolutionVerificationCard from "@/components/ResolutionVerificationCard";
import CivicMap from "@/components/CivicMap";
import { format } from "date-fns";

export default function IncidentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const incidentId = params?.id as string;

  const [incident, setIncident] = useState<IncidentDetail | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Action states
  const [newStatus, setNewStatus] = useState<IssueStatus>("IN_PROGRESS");
  const [statusNote, setStatusNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [assignDeptId, setAssignDeptId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [updatingAssign, setUpdatingAssign] = useState(false);

  const [internalNote, setInternalNote] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  // Resolution upload state
  const [afterImageUrl, setAfterImageUrl] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [uploadingResolution, setUploadingResolution] = useState(false);

  useEffect(() => {
    if (incidentId) {
      loadIncident();
      analyticsService.getDepartments().then(setDepartments).catch(console.error);
    }
  }, [incidentId]);

  const loadIncident = async () => {
    setLoading(true);
    try {
      const data = await incidentsService.getIncidentById(incidentId);
      setIncident(data);
      setNewStatus(data.status);
      setAssignDeptId(data.department_id || "");
    } catch (e) {
      console.error("Failed to load incident detail", e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!incident) return;
    setUpdatingStatus(true);
    try {
      await incidentsService.updateStatus(incident.id, newStatus, statusNote);
      await loadIncident();
      setStatusNote("");
    } catch (e: any) {
      alert(e.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignUpdate = async () => {
    if (!incident) return;
    setUpdatingAssign(true);
    try {
      await incidentsService.assignIncident(incident.id, {
        department_id: assignDeptId || undefined,
        note: assignNote || undefined,
      });
      await loadIncident();
      setAssignNote("");
    } catch (e: any) {
      alert(e.message || "Failed to assign department");
    } finally {
      setUpdatingAssign(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incident || !internalNote.trim()) return;
    setAddingNote(true);
    try {
      await incidentsService.addNote(incident.id, internalNote, true);
      await loadIncident();
      setInternalNote("");
    } catch (e: any) {
      alert("Failed to add note");
    } finally {
      setAddingNote(false);
    }
  };

  const handleResolutionUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incident || !afterImageUrl.trim()) return;
    setUploadingResolution(true);
    try {
      await incidentsService.uploadResolution(incident.id, {
        after_image_url: afterImageUrl,
        resolution_notes: resolutionNotes || "Repairs executed by municipal maintenance squad.",
        trigger_verification: true,
      });
      await loadIncident();
    } catch (e: any) {
      alert("Failed to upload resolution photo");
    } finally {
      setUploadingResolution(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshCw className="h-8 w-8 text-purple-400 animate-spin" />
        <span className="text-xs text-slate-400">Loading incident investigation files...</span>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <h2 className="text-lg font-bold text-white">Incident Not Found</h2>
        <Link href="/authority/incidents" className="text-xs text-purple-400 hover:underline">
          Return to Incidents Ledger
        </Link>
      </div>
    );
  }

  const primaryImage = incident.images && incident.images.length > 0 ? incident.images[0].image_url : null;
  const resolutionImage = incident.resolution_images && incident.resolution_images.length > 0 ? incident.resolution_images[0].image_url : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Breadcrumbs & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <Link
            href="/authority/incidents"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Incidents Ledger
          </Link>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-xs font-bold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded border border-purple-500/20">
              {incident.incident_number}
            </span>
            <PriorityBadge priority={incident.priority_level} score={incident.priority_score} showScore={true} />
            <SeverityBadge severity={incident.severity} score={incident.severity_score} showScore={true} />
            <StatusBadge status={incident.status} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{incident.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">
            {incident.report_count} citizen reports linked
          </span>
        </div>
      </div>

      {/* Main Investigation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Evidence, Map & Resolution (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Photos & Map Grid */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-purple-400" />
              Canonical Geospatial Context
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Photo */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                {primaryImage ? (
                  <img src={primaryImage} alt="Canonical issue photo" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">No Image</div>
                )}
                <div className="absolute bottom-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] text-slate-300 border border-slate-800">
                  Initial Citizen Photo
                </div>
              </div>

              {/* Map Preview */}
              <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-800">
                <CivicMap
                  center={[incident.canonical_lat, incident.canonical_lng]}
                  zoom={14}
                  interactive={true}
                  markerPosition={[incident.canonical_lat, incident.canonical_lng]}
                />
              </div>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-white block">Incident Description:</span>
              <p>{incident.description}</p>
              <div className="text-[11px] text-slate-400 pt-1">
                📍 {incident.address} ({incident.locality}, {incident.ward})
              </div>
            </div>
          </div>

          {/* Linked Citizen Submissions (Duplicate Evidence) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-400" />
                Linked Citizen Reports ({incident.reports?.length || 1})
              </h2>
              <span className="text-xs text-slate-400">Merged via Duplicate Radar</span>
            </div>

            <div className="space-y-2.5">
              {incident.reports?.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <span className="font-mono text-[11px] text-blue-400 font-bold">{rep.report_number}</span>
                    <p className="text-slate-300">{rep.description}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {format(new Date(rep.created_at), "MMM d, h:mm a")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Resolution Verification Card & After Photo Uploader */}
          <div className="space-y-4">
            <ResolutionVerificationCard
              beforeImageUrl={primaryImage || undefined}
              afterImageUrl={resolutionImage || undefined}
              verifications={incident.ai_verifications || []}
              incidentId={incident.id}
              categoryCode={incident.category_id}
              canVerify={true}
              onVerificationComplete={loadIncident}
            />

            {/* Quick After-Photo Uploader Form */}
            {!resolutionImage && (
              <form
                onSubmit={handleResolutionUpload}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3"
              >
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <Upload className="h-4 w-4 text-emerald-400" />
                  Upload Field Resolution Evidence (After Photo)
                </h3>
                <div className="space-y-2">
                  <input
                    type="url"
                    required
                    value={afterImageUrl}
                    onChange={(e) => setAfterImageUrl(e.target.value)}
                    placeholder="Enter After-Repair Image URL (e.g. https://images.unsplash.com/...)"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAfterImageUrl("https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop&q=80")}
                      className="text-[10px] text-emerald-400 hover:underline"
                    >
                      + Use Demo Clean Asphalt Restoration Photo
                    </button>
                  </div>
                  <textarea
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    rows={2}
                    placeholder="Officer repair notes / materials used..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadingResolution || !afterImageUrl}
                  className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                >
                  {uploadingResolution ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Upload & Trigger AI Verification
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Triage Operations, Status Transitions & Notes (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Operations Panel: Status Transition */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-purple-400" />
              Incident State Transition
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Change Status:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as IssueStatus)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
                >
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLUTION_PENDING">RESOLUTION_PENDING</option>
                  <option value="VERIFICATION_PENDING">VERIFICATION_PENDING</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Transition Audit Note:
                </label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Crew deployed to site..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={updatingStatus || newStatus === incident.status}
                className="w-full rounded-xl bg-purple-600 py-2 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-50 transition-all shadow-md shadow-purple-600/20 flex items-center justify-center gap-1.5"
              >
                {updatingStatus ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Edit3 className="h-4 w-4" />}
                Apply Status Change
              </button>
            </div>
          </div>

          {/* Department & Officer Assignment Panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Building className="h-4 w-4 text-purple-400" />
              Department Assignment Override
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Assign Department:
                </label>
                <select
                  value={assignDeptId}
                  onChange={(e) => setAssignDeptId(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleAssignUpdate}
                disabled={updatingAssign}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5"
              >
                {updatingAssign ? <RefreshCw className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
                Update Assignment
              </button>
            </div>
          </div>

          {/* Audit History Timeline */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-400" />
              Incident Audit Trail
            </h2>
            <div className="pt-2 border-t border-slate-800">
              <IncidentTimeline history={incident.status_history || []} currentStatus={incident.status} />
            </div>
          </div>

          {/* Internal Officer Notes */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-amber-400" />
              Internal Operational Notes ({incident.notes?.length || 0})
            </h2>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={2}
                placeholder="Add confidential officer note or dispatch log..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-purple-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={addingNote || !internalNote.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-all"
              >
                <Send className="h-3.5 w-3.5" /> Add Note
              </button>
            </form>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              {incident.notes?.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <strong className="text-slate-300">{n.author_name || "Officer"}</strong>
                    <span>{format(new Date(n.created_at), "MMM d, h:mm a")}</span>
                  </div>
                  <p className="text-slate-300">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
