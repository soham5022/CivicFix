"use client";

import React, { useEffect, useState } from "react";
import { analyticsService } from "@/services/analyticsService";
import { Department, IssueCategory } from "@/types";
import { Building, Layers, ShieldCheck, Plus, RefreshCw, CheckCircle2 } from "lucide-react";
import SeverityBadge from "@/components/SeverityBadge";

export default function AdminPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [deptData, catData] = await Promise.all([
        analyticsService.getDepartments(),
        analyticsService.getCategories(),
      ]);
      setDepartments(deptData || []);
      setCategories(catData || []);
    } catch (e) {
      console.error("Admin data load failed", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-amber-400" />
          System & Department Administration
        </h1>
        <p className="text-xs text-slate-400">
          Configure municipal departments, default category risk weights, and system routing settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Departments Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="h-5 w-5 text-purple-400" />
              Municipal Departments ({departments.length})
            </h2>
          </div>

          <div className="space-y-3">
            {departments.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{d.name}</span>
                  <span className="font-mono text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                    {d.code}
                  </span>
                </div>
                <p className="text-slate-400">{d.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
                  <span>Contact: {d.contact_email}</span>
                  <span>{d.phone || "Active Duty"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Issue Categories Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-400" />
              Configured Issue Categories ({categories.length})
            </h2>
          </div>

          <div className="space-y-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{c.name}</span>
                  <SeverityBadge severity={c.default_severity} />
                </div>
                <p className="text-slate-400">{c.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
                  <span className="font-mono text-slate-400">code: {c.code}</span>
                  <span className="text-purple-400 font-medium">
                    Auto-Route: {c.default_department?.name || "Roads & Infrastructure"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
