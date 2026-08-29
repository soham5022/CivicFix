"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { incidentsService } from "@/services/incidentsService";
import { analyticsService } from "@/services/analyticsService";
import { Incident, Department, IssueCategory } from "@/types";
import {
  Search,
  Filter,
  ArrowUpDown,
  Layers,
  ChevronRight,
  ShieldCheck,
  Building,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SeverityBadge from "@/components/SeverityBadge";
import PriorityBadge from "@/components/PriorityBadge";
import { TableRowSkeleton } from "@/components/LoadingSkeleton";
import { format } from "date-fns";

export default function AuthorityIncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sorting
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    analyticsService.getDepartments().then(setDepartments).catch(console.error);
    analyticsService.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [search, selectedDepartment, selectedCategory, selectedStatus, selectedSeverity, sortBy, order]);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await incidentsService.getIncidents({
        search: search || undefined,
        department_id: selectedDepartment || undefined,
        category_id: selectedCategory || undefined,
        status: selectedStatus || undefined,
        severity: selectedSeverity || undefined,
        sort_by: sortBy,
        order: order,
      });
      setIncidents(data || []);
    } catch (e) {
      console.error("Failed to load incidents", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Layers className="h-6 w-6 text-purple-400" />
            Municipal Incidents Ledger
          </h1>
          <p className="text-xs text-slate-400">
            Triage, filter, and inspect canonical civic incidents with AI-assigned priority rankings.
          </p>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Showing <strong className="text-white">{incidents.length}</strong> Incidents
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-2.5 p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, ticket ID, locality..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-purple-500 focus:outline-none"
          />
        </div>

        {/* Department Filter */}
        <div>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="VERIFICATION_PENDING">Verification Pending</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {/* Severity Filter */}
        <div>
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-purple-500 focus:outline-none"
          >
            <option value="priority">Sort by Priority (AI)</option>
            <option value="severity">Sort by Severity</option>
            <option value="date">Sort by Date</option>
            <option value="reports">Sort by Reports Count</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3.5 px-4">Priority (AI)</th>
                <th className="py-3.5 px-4">Ticket & Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Reports</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <>
                  <TableRowSkeleton />
                  <TableRowSkeleton />
                  <TableRowSkeleton />
                </>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No matching incidents found. Try adjusting your filters.
                  </td>
                </tr>
              ) : (
                incidents.map((inc) => {
                  return (
                    <tr
                      key={inc.id}
                      className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityBadge priority={inc.priority_level} score={inc.priority_score} showScore={true} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] text-purple-400 font-bold">{inc.incident_number}</div>
                        <div className="font-bold text-white max-w-xs truncate group-hover:text-purple-300">
                          {inc.title}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-slate-200">{inc.category_name}</span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[180px] truncate text-slate-400">
                        {inc.locality || inc.address}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-purple-300 font-medium">{inc.department_name || "Unassigned"}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap font-mono font-bold text-blue-400">
                        {inc.report_count}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/authority/incidents/${inc.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-purple-400 hover:text-purple-300 hover:underline"
                        >
                          Investigate <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
