import React from "react";
import Link from "next/link";
import { ShieldAlert, Github, Heart, Cpu, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 text-slate-400 text-xs">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left branding */}
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <ShieldAlert className="h-3.5 w-3.5" />
            </div>
            <span className="font-semibold text-slate-200">CivicFix</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">AI Civic Intelligence Platform</span>
          </div>

          {/* Center AI Engine indicator */}
          <div className="flex items-center gap-2 text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-full border border-slate-800">
            <Cpu className="h-3.5 w-3.5 text-blue-400" />
            <span>AI Provider: <strong className="text-slate-300">Mock & Vision Engine (Pluggable)</strong></span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>

          {/* Right Links */}
          <div className="flex items-center gap-4 text-slate-400">
            <Link href="/map" className="hover:text-slate-200 transition-colors">Public Map</Link>
            <Link href="/report" className="hover:text-slate-200 transition-colors">Report Issue</Link>
            <Link href="/authority" className="hover:text-slate-200 transition-colors">Authority Portal</Link>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-900 text-center text-slate-400">
          <p>© 2026 CivicFix. Transforming citizen photos into verified municipal resolution.</p>
        </div>
      </div>
    </footer>
  );
}
