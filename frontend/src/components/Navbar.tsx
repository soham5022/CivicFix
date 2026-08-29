"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldAlert,
  MapPin,
  FilePlus2,
  LayoutDashboard,
  ShieldCheck,
  BarChart3,
  Bell,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { UserRole } from "@/types";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, demoLogin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["CITIZEN", "AUTHORITY", "ADMIN"] },
    { href: "/report", label: "Report Issue", icon: FilePlus2, roles: ["CITIZEN", "AUTHORITY", "ADMIN"], highlight: true },
    { href: "/map", label: "Civic Map", icon: MapPin, roles: ["CITIZEN", "AUTHORITY", "ADMIN"] },
    { href: "/authority", label: "Authority Center", icon: ShieldCheck, roles: ["AUTHORITY", "ADMIN"] },
    { href: "/authority/analytics", label: "Analytics", icon: BarChart3, roles: ["AUTHORITY", "ADMIN"] },
  ];

  const filteredLinks = navLinks.filter((link) =>
    user ? link.roles.includes(user.role) : link.roles.includes("CITIZEN")
  );

  const handleRoleSwitch = async (newRole: UserRole) => {
    await demoLogin(newRole);
    setRoleDropdownOpen(false);
    if (newRole === "CITIZEN") {
      router.push("/dashboard");
    } else {
      router.push("/authority");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              CivicFix
              <span className="inline-flex items-center rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-400 border border-blue-500/20">
                AI Intelligence
              </span>
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {filteredLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  link.highlight
                    ? "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/25 ml-2"
                    : isActive
                    ? "bg-slate-800/80 text-blue-400 border border-slate-700/60"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/40"
                }`}
              >
                <Icon className={`h-4 w-4 ${link.highlight ? "text-white" : isActive ? "text-blue-400" : "text-slate-400"}`} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Role Switcher, Notifications, User */}
        <div className="hidden md:flex items-center gap-3">
          {/* Quick Demo Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
              title="Switch demo role perspective"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Role: <strong className="text-white uppercase">{user?.role || "CITIZEN"}</strong></span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-slate-900 p-2 shadow-2xl z-50">
                <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Switch Demo Persona
                </div>
                <button
                  onClick={() => handleRoleSwitch("CITIZEN")}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    user?.role === "CITIZEN" ? "bg-blue-600/20 text-blue-400" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <UserIcon className="h-3.5 w-3.5 text-blue-400" /> Citizen (Aarav)
                  </span>
                  {user?.role === "CITIZEN" && <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded">Active</span>}
                </button>
                <button
                  onClick={() => handleRoleSwitch("AUTHORITY")}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    user?.role === "AUTHORITY" ? "bg-purple-600/20 text-purple-400" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-purple-400" /> Authority Officer
                  </span>
                  {user?.role === "AUTHORITY" && <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">Active</span>}
                </button>
                <button
                  onClick={() => handleRoleSwitch("ADMIN")}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    user?.role === "ADMIN" ? "bg-amber-600/20 text-amber-400" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-400" /> Commissioner / Admin
                  </span>
                  {user?.role === "ADMIN" && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">Active</span>}
                </button>
              </div>
            )}
          </div>

          {/* Notifications Icon Link */}
          <Link
            href="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-white transition-colors"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
            </span>
          </Link>

          {/* User profile / Logout */}
          <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
            <div className="flex flex-col text-right">
              <span className="text-xs font-semibold text-white leading-tight">{user?.full_name || "Guest Citizen"}</span>
              <span className="text-[10px] text-slate-400 leading-tight">{user?.email || "citizen@civicfix.org"}</span>
            </div>
            <button
              onClick={logout}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/notifications"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400"
          >
            <Bell className="h-4 w-4" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          <div className="space-y-1">
            {filteredLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                    pathname === link.href ? "bg-slate-800 text-blue-400" : "text-slate-300 hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 text-slate-400" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Logged in as <strong className="text-white">{user?.role}</strong>
            </div>
            <button
              onClick={() => handleRoleSwitch(user?.role === "CITIZEN" ? "AUTHORITY" : "CITIZEN")}
              className="text-xs bg-slate-800 text-blue-400 px-3 py-1.5 rounded-lg border border-slate-700 font-medium"
            >
              Switch Role
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
