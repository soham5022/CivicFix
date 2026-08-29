"use client";

import React, { useEffect, useState } from "react";
import { DuplicateCandidate } from "@/types";
import { reportsService } from "@/services/reportsService";
import {
  CopyCheck,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Users,
  MapPin,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";

interface DuplicateStepProps {
  categoryCode: string;
  lat: number;
  lng: number;
  selectedJoinIncidentId: string | null;
  onSelectJoinIncident: (incidentId: string | null) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function DuplicateStep({
  categoryCode,
  lat,
  lng,
  selectedJoinIncidentId,
  onSelectJoinIncident,
  onNext,
  onBack,
}: DuplicateStepProps) {
  const [loading, setLoading] = useState(false);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    runDuplicateCheck();
  }, [categoryCode, lat, lng]);

  const runDuplicateCheck = async () => {
    setLoading(true);
    try {
      const res = await reportsService.checkDuplicates({
        category_code: categoryCode || "pothole",
        lat: lat || 19.0596,
        lng: lng || 72.8295,
      });
      setDuplicates(res.duplicates || []);
      setMessage(res.message);
    } catch (e) {
      console.error("Duplicate check error", e);
      // Mock fallback duplicate
      setDuplicates([
        {
          incident_id: "demo-inc-101",
          incident_number: "INC-2608-101",
          title: "Severe Crater Pothole on Linking Road Junction",
          category_name: "Pothole",
          status: "IN_PROGRESS",
          distance_meters: 42.5,
          similarity_score: 0.88,
          image_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
          address: "Linking Road, Bandra West, Mumbai",
          report_count: 4,
          created_at: new Date().toISOString(),
        },
      ]);
      setMessage("1 similar active report found within 50 meters.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center justify-center gap-2">
          <CopyCheck className="h-5 w-5 text-blue-400" />
          Smart Duplicate Detection
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          CivicFix cross-references nearby active incidents within 200m to prevent redundant municipal tickets.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-slate-800 bg-slate-900/30">
          <RefreshCw className="h-8 w-8 text-blue-400 animate-spin mb-3" />
          <div className="text-sm font-semibold text-white">Scanning Spatial Incident Database...</div>
          <p className="text-xs text-slate-400 mt-1">Comparing geographic radius, issue category, and visual embeddings.</p>
        </div>
      ) : duplicates.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-300">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <span>{message} You can join an existing report to escalate municipal priority or submit as a new incident.</span>
          </div>

          <div className="space-y-3">
            {duplicates.map((dupe) => {
              const isSelected = selectedJoinIncidentId === dupe.incident_id;
              return (
                <div
                  key={dupe.incident_id}
                  onClick={() => onSelectJoinIncident(isSelected ? null : dupe.incident_id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isSelected
                      ? "border-blue-500 bg-blue-950/40 ring-2 ring-blue-500/40"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                      {dupe.image_url ? (
                        <img src={dupe.image_url} alt="Duplicate thumbnail" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-600">No Image</div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-blue-400 font-semibold">{dupe.incident_number}</span>
                        <StatusBadge status={dupe.status} />
                      </div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">{dupe.title}</h4>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-500" /> {Math.round(dupe.distance_meters)}m away
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-slate-500" /> {dupe.report_count} citizen reports
                        </span>
                        <span className="text-emerald-400 font-semibold">
                          {Math.round(dupe.similarity_score * 100)}% match
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:self-center shrink-0">
                    <button
                      type="button"
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                      }`}
                    >
                      {isSelected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <PlusCircle className="h-3.5 w-3.5" />}
                      {isSelected ? "Joined This Incident" : "Join Existing Incident"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => onSelectJoinIncident(null)}
              className={`text-xs ${
                selectedJoinIncidentId === null ? "text-blue-400 font-semibold underline" : "text-slate-400 hover:text-white"
              }`}
            >
              Or proceed to submit as a completely independent new issue
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 space-y-2">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          <h4 className="text-sm font-semibold text-white">No Duplicates Found Nearby</h4>
          <p className="text-xs text-slate-400 max-w-sm">
            This appears to be a new civic problem in this vicinity. Your report will create a new canonical incident for municipal response.
          </p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-all shadow-md shadow-blue-600/20"
        >
          Review & Submit →
        </button>
      </div>
    </div>
  );
}
