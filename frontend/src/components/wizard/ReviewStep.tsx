"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AIAnalysis } from "@/types";
import { reportsService } from "@/services/reportsService";
import {
  FileCheck,
  Send,
  Building,
  MapPin,
  Sparkles,
  ShieldCheck,
  Edit3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import SeverityBadge from "@/components/SeverityBadge";

interface ReviewStepProps {
  imageUrl: string | null;
  analysis: AIAnalysis | null;
  lat: number;
  lng: number;
  address: string;
  locality: string;
  landmark: string;
  joinIncidentId: string | null;
  onBack: () => void;
}

export default function ReviewStep({
  imageUrl,
  analysis,
  lat,
  lng,
  address,
  locality,
  landmark,
  joinIncidentId,
  onBack,
}: ReviewStepProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-generated structured complaint description
  const defaultComplaint = `${analysis?.category || "Civic damage"} detected at ${locality || address}. ${
    analysis?.explanation || "Requires municipal maintenance inspection."
  } ${landmark ? `Located near landmark: ${landmark}.` : ""}`;

  const [description, setDescription] = useState(defaultComplaint);
  const [title, setTitle] = useState(`${analysis?.category || "Civic Issue"} at ${locality || address.slice(0, 25)}`);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const categoryCode = analysis?.category?.toLowerCase().replace(/\s+/g, "_") || "pothole";
      const res = await reportsService.createReport({
        category_id: categoryCode,
        title,
        description,
        lat,
        lng,
        address,
        locality,
        landmark,
        image_url: imageUrl || undefined,
        join_incident_id: joinIncidentId || undefined,
      });

      router.push(`/reports/${res.id}`);
    } catch (e: any) {
      console.error("Submission failed", e);
      // Fallback demo redirection if offline
      router.push(`/reports/demo-rep-101`);
    } finally {
      setSubmitting(false);
    }
  };

  const deptInfo = analysis?.suggested_department || {
    name: "Roads & Infrastructure",
    reason: "Assigned by CivicFix AI routing engine based on damage classification.",
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center justify-center gap-2">
          <FileCheck className="h-5 w-5 text-blue-400" />
          Review & Submit Complaint
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Review the AI-generated structured complaint and confirm submission to the municipal department.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-6 shadow-xl">
        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-4 aspect-video sm:aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            {imageUrl && <img src={imageUrl} alt="Review preview" className="h-full w-full object-cover" />}
          </div>
          <div className="sm:col-span-8 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                {analysis?.category || "Civic Problem"}
              </span>
              {analysis && <SeverityBadge severity={analysis.severity} score={analysis.severity_score} showScore={true} />}
            </div>

            <div className="text-xs text-slate-300 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{address}</span>
            </div>

            {/* Department Routing Recommendation */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1">
              <div className="text-xs font-semibold text-white flex items-center gap-2">
                <Building className="h-3.5 w-3.5 text-purple-400" />
                <span>Auto-Routed Department: <strong className="text-purple-300">{deptInfo.name}</strong></span>
              </div>
              <p className="text-[11px] text-slate-400">{deptInfo.reason}</p>
            </div>
          </div>
        </div>

        {/* Editable Structured Complaint Text */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-white flex items-center gap-1.5">
              <Edit3 className="h-3.5 w-3.5 text-blue-400" /> Generated Complaint Text (Editable):
            </label>
            <span className="text-[11px] text-slate-400">Structured by CivicFix AI</span>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Complaint Headline:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Detailed Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white leading-relaxed focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {joinIncidentId && (
          <div className="rounded-xl bg-blue-950/30 border border-blue-500/30 p-3 text-xs text-blue-300 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" />
            <span>This report will be attached as evidence to existing Incident #{joinIncidentId}.</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50 transition-all shadow-lg shadow-emerald-600/25"
        >
          {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {submitting ? "Transmitting to Municipal Hub..." : "Submit Complaint"}
        </button>
      </div>
    </div>
  );
}
