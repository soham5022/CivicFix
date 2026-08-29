"use client";

import React, { useState } from "react";
import { Upload, Camera, Image as ImageIcon, CheckCircle2, Sparkles, X } from "lucide-react";
import { aiService } from "@/services/aiService";

interface ImageStepProps {
  imageFile: File | null;
  imageUrl: string | null;
  onImageSelected: (file: File | null, url: string) => void;
  onNext: () => void;
}

const SAMPLE_DEMO_IMAGES = [
  {
    name: "Deep Pothole",
    url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
    cat: "pothole",
  },
  {
    name: "Garbage Dump",
    url: "https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=80",
    cat: "garbage_accumulation",
  },
  {
    name: "Broken Streetlight",
    url: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=80",
    cat: "broken_streetlight",
  },
  {
    name: "Water Leakage",
    url: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80",
    cat: "water_leakage",
  },
  {
    name: "Fallen Tree",
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80",
    cat: "fallen_tree",
  },
];

export default function ImageStep({
  imageFile,
  imageUrl,
  onImageSelected,
  onNext,
}: ImageStepProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image size exceeds 10MB limit.");
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    onImageSelected(file, previewUrl);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-white tracking-tight">Upload Issue Photo</h2>
        <p className="mt-1 text-xs text-slate-400">
          Upload a clear photo of the civic problem. CivicFix AI will analyze the damage and auto-classify the report.
        </p>
      </div>

      {/* Main Upload Dropzone */}
      {!imageUrl ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all ${
            dragActive
              ? "border-blue-500 bg-blue-950/20"
              : "border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-400 border border-blue-500/20 mb-4">
            <Upload className="h-8 w-8" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Drag and drop your photo here, or{" "}
            <label className="text-blue-400 hover:text-blue-300 cursor-pointer underline underline-offset-2">
              browse files
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">Supports JPG, PNG, WebP up to 10MB</p>
        </div>
      ) : (
        <div className="relative aspect-video max-w-xl mx-auto overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
          <img src={imageUrl} alt="Uploaded issue" className="h-full w-full object-cover" />
          <button
            onClick={() => onImageSelected(null, "")}
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-slate-300 hover:text-white border border-slate-700 backdrop-blur-sm transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs font-medium text-emerald-400 border border-slate-800 backdrop-blur-sm">
            <CheckCircle2 className="h-4 w-4" />
            Photo ready for AI analysis
          </div>
        </div>
      )}

      {error && <div className="text-center text-xs text-rose-400 font-medium">{error}</div>}

      {/* Demo Sample Photos Shortcut */}
      <div className="pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Quick Demo Sample Images:
          </span>
          <span className="text-[11px] text-slate-500">Click to load instantly</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {SAMPLE_DEMO_IMAGES.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onImageSelected(null, sample.url)}
              className="flex flex-col items-center gap-1.5 p-2 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-blue-500/50 hover:bg-slate-900 transition-all text-left group"
            >
              <div className="h-14 w-full overflow-hidden rounded-lg bg-slate-950">
                <img
                  src={sample.url}
                  alt={sample.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="text-[11px] font-medium text-slate-300 group-hover:text-white truncate w-full">
                {sample.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          disabled={!imageUrl}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-600/20"
        >
          <Sparkles className="h-4 w-4 text-amber-300" />
          Analyze with AI →
        </button>
      </div>
    </div>
  );
}
