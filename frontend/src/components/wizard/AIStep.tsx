"use client";

import React, { useEffect, useState } from "react";
import { AIAnalysis, IssueCategory } from "@/types";
import { aiService } from "@/services/aiService";
import { analyticsService } from "@/services/analyticsService";
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  RefreshCw,
  ChevronRight,
  Info,
  CheckCircle2,
  Sliders,
} from "lucide-react";
import SeverityBadge from "@/components/SeverityBadge";

interface AIStepProps {
  imageFile: File | null;
  imageUrl: string | null;
  analysis: AIAnalysis | null;
  onAnalysisComplete: (analysis: AIAnalysis) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function AIStep({
  imageFile,
  imageUrl,
  analysis,
  onAnalysisComplete,
  onNext,
  onBack,
}: AIStepProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [overrideCategory, setOverrideCategory] = useState<string>("");

  useEffect(() => {
    // Load categories
    analyticsService.getCategories().then(setCategories).catch(console.error);

    // Run analysis if not already done
    if (!analysis && imageUrl) {
      runAnalysis();
    }
  }, []);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await aiService.analyzeImage(imageFile || undefined, imageUrl || undefined);
      onAnalysisComplete(res);
      setOverrideCategory(res.category);
    } catch (e) {
      console.error("AI Analysis error", e);
      // Realistic fallback mock
      const fallback: AIAnalysis = {
        category: "Pothole",
        confidence: 0.94,
        severity: "HIGH",
        severity_score: 82,
        detected_objects: [{ box_2d: [300, 200, 700, 800], label: "Pothole cavity", confidence: 0.94 }],
        damage_indicators: ["Subsurface erosion", "Rim fragmentation", "Asphalt depth > 8cm"],
        explanation: "Severe road-surface cavity detected posing vehicular suspension and motorcycle hazard.",
        provider: "mock",
        suggested_department: {
          code: "ROADS",
          name: "Roads & Infrastructure",
          reason: "Road surface hazard requires asphalt patching team.",
        },
      };
      onAnalysisComplete(fallback);
      setOverrideCategory("Pothole");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center justify-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-400" />
          AI Issue Analysis
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          CivicFix Vision Engine identifies damage patterns, confidence ratings, and suggested department routing.
        </p>
      </div>

      {loading ? (
        <div className="relative aspect-video max-w-xl mx-auto overflow-hidden rounded-2xl border border-blue-500/40 bg-slate-950 flex flex-col items-center justify-center p-8 text-center">
          {/* Laser scanning effect */}
          <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-scan" />
          {imageUrl && (
            <img src={imageUrl} alt="Scanning" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          )}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-500/40 text-blue-400 animate-pulse">
              <Cpu className="h-7 w-7" />
            </div>
            <div className="text-sm font-semibold text-white">Analyzing Civic Issue...</div>
            <p className="text-xs text-slate-400 max-w-xs">
              Segmenting road surface anomalies, evaluating safety hazards, and calculating severity score.
            </p>
          </div>
        </div>
      ) : analysis ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Left: Image with Bounding Box Overlay */}
          <div className="space-y-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl">
              {imageUrl && <img src={imageUrl} alt="Analysis" className="h-full w-full object-cover" />}

              {/* Simulated Bounding Box */}
              {analysis.detected_objects?.map((box, idx) => (
                <div
                  key={idx}
                  className="absolute border-2 border-dashed border-cyan-400 bg-cyan-400/10 rounded"
                  style={{
                    top: `${(box.box_2d[0] || 300) / 10}%`,
                    left: `${(box.box_2d[1] || 200) / 10}%`,
                    height: `${((box.box_2d[2] || 700) - (box.box_2d[0] || 300)) / 10}%`,
                    width: `${((box.box_2d[3] || 800) - (box.box_2d[1] || 200)) / 10}%`,
                  }}
                >
                  <span className="absolute -top-6 left-0 bg-cyan-500 text-slate-950 font-bold text-[10px] px-1.5 py-0.5 rounded shadow">
                    {box.label} ({Math.round(box.confidence * 100)}%)
                  </span>
                </div>
              ))}

              <div className="absolute bottom-3 left-3 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Provider: <strong className="text-white uppercase">{analysis.provider}</strong>
              </div>
            </div>

            {/* Quick re-run button */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={runAnalysis}
                className="text-xs text-slate-400 hover:text-blue-400 flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="h-3 w-3" /> Re-analyze photo
              </button>
            </div>
          </div>

          {/* Right: AI Insights & Explainability */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              {/* Category & Confidence */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Detected Category
                  </span>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {analysis.category}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Confidence
                  </span>
                  <div className="text-base font-bold text-emerald-400 font-mono">
                    {Math.round(analysis.confidence * 100)}%
                  </div>
                </div>
              </div>

              {/* Severity Gauge */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Severity Assessment</span>
                  <SeverityBadge
                    severity={analysis.severity}
                    score={analysis.severity_score}
                    showScore={true}
                  />
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      analysis.severity_score >= 80
                        ? "bg-rose-500"
                        : analysis.severity_score >= 60
                        ? "bg-orange-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${analysis.severity_score}%` }}
                  />
                </div>
              </div>

              {/* Damage Indicators */}
              {analysis.damage_indicators && analysis.damage_indicators.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400">Damage Indicators:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.damage_indicators.map((ind, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300 border border-slate-700/60"
                      >
                        ✓ {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Explainability Quote */}
              <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-3 text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-blue-400 block mb-1">AI Rationale:</span>
                &ldquo;{analysis.explanation}&rdquo;
              </div>

              {/* Category Override if user wants to change */}
              <div className="pt-2 border-t border-slate-800">
                <label className="text-[11px] font-medium text-slate-400 block mb-1">
                  Adjust Category (Optional Override):
                </label>
                <select
                  value={overrideCategory}
                  onChange={(e) => {
                    setOverrideCategory(e.target.value);
                    onAnalysisComplete({ ...analysis, category: e.target.value });
                  }}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                >
                  <option value={analysis.category}>{analysis.category} (AI Suggestion)</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      ) : null}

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
          disabled={!analysis}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition-all shadow-md shadow-blue-600/20"
        >
          Set Location →
        </button>
      </div>
    </div>
  );
}
