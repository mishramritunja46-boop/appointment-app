"use client";

import { useQuery } from "convex/react";
import { api } from "@derma/convex";
import { useAuth } from "@clerk/nextjs";
import {
  CalendarDays, Users, ClipboardList, CheckCircle,
  Clock, XCircle, ArrowRight, TrendingUp
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const skip = !isLoaded || !isSignedIn;

  const appointments = useQuery(api.appointments.getAll, skip ? "skip" : {});
  const patients = useQuery(api.patients.getAll, skip ? "skip" : {});

  const today = new Date().toISOString().split("T")[0];
  const todaysApts = appointments?.filter(a => a.slot?.date === today) ?? [];
  const pending = appointments?.filter(a => a.status === "pending") ?? [];
  const completed = appointments?.filter(a => a.status === "completed") ?? [];
  const cancelled = appointments?.filter(a => a.status === "cancelled") ?? [];
  const isLoading = appointments === undefined || patients === undefined;

  const stats = [
    {
      label: "Today's Appointments",
      value: todaysApts.length,
      icon: CalendarDays,
      accent: "from-violet-500 to-indigo-600",
      text: "text-violet-400",
      ring: "ring-violet-500/20",
      href: "/appointments",
    },
    {
      label: "Total Patients",
      value: patients?.length ?? 0,
      icon: Users,
      accent: "from-emerald-400 to-teal-600",
      text: "text-emerald-400",
      ring: "ring-emerald-500/20",
      href: "/patients",
    },
    {
      label: "Pending Review",
      value: pending.length,
      icon: Clock,
      accent: "from-amber-400 to-orange-500",
      text: "text-amber-400",
      ring: "ring-amber-500/20",
      href: "/appointments",
    },
    {
      label: "Completed",
      value: completed.length,
      icon: CheckCircle,
      accent: "from-sky-400 to-blue-600",
      text: "text-sky-400",
      ring: "ring-sky-500/20",
      href: "/appointments",
    },
  ];

  const statusStyles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30",
    confirmed: "bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/30",
    completed: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30",
    cancelled: "bg-red-500/10 text-red-400 ring-1 ring-red-500/30",
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-8 space-y-8">

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400 mb-1">Admin Dashboard</p>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Clinic Overview
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-400">Live Updates</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, accent, text, ring, href }) => (
          <Link
            key={label}
            href={href}
            className={`group relative bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-6 ring-1 ${ring} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden`}
          >
            {/* Background glow */}
            <div className={`absolute -top-8 -right-8 w-32 h-32 bg-linear-to-br ${accent} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity duration-300`} />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{label}</span>
                <div className={`w-9 h-9 rounded-xl bg-linear-to-br ${accent} flex items-center justify-center shadow-lg`}>
                  <Icon size={16} className="text-white" />
                </div>
              </div>

              {isLoading ? (
                <div className="h-9 w-16 bg-zinc-800 rounded-lg animate-pulse" />
              ) : (
                <div className={`text-4xl font-black tracking-tight ${text}`}>{value}</div>
              )}

              <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-[-8px] group-hover:translate-x-0">
                <span className="text-xs font-semibold text-zinc-500">View details</span>
                <ArrowRight size={12} className="text-zinc-500" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Today's Appointments — takes 2 cols */}
        <div className="xl:col-span-2 bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800">
            <div>
              <h2 className="text-base font-bold text-white">Today's Appointments</h2>
              <p className="text-xs text-zinc-500 mt-0.5">{todaysApts.length} scheduled for today</p>
            </div>
            <Link
              href="/appointments"
              className="flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 px-3 py-2 rounded-lg transition-all duration-200"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-zinc-800/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : todaysApts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-zinc-800 flex items-center justify-center">
                  <CalendarDays size={24} className="text-zinc-600" />
                </div>
                <p className="text-sm text-zinc-500 font-medium">No appointments today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todaysApts.map((apt) => (
                  <div
                    key={apt._id}
                    className="group flex items-center justify-between bg-zinc-800/40 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl px-4 py-3.5 transition-all duration-200 hover:translate-x-1"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-violet-500/10 text-violet-400 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap ring-1 ring-violet-500/20">
                        {apt.slot?.startTime} – {apt.slot?.endTime}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{apt.patientName}</p>
                        <p className="text-xs text-zinc-500 truncate max-w-[200px]">{apt.reason}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg capitalize ${statusStyles[apt.status] ?? "bg-zinc-800 text-zinc-400"}`}>
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column — summary cards */}
        <div className="flex flex-col gap-6">

          {/* Total lifetime */}
          <div className="relative bg-linear-to-br from-violet-600/20 to-indigo-900/20 border border-violet-500/20 rounded-2xl p-6 overflow-hidden">
            <div className="absolute -bottom-6 -right-6 w-28 h-28 bg-violet-500/20 rounded-full blur-2xl" />
            <TrendingUp size={26} className="text-violet-400 mb-4" />
            <div className="text-5xl font-black text-white tracking-tight">{appointments?.length ?? 0}</div>
            <p className="text-sm text-violet-300/70 font-medium mt-1">Total Lifetime Appointments</p>
          </div>

          {/* Cancelled today */}
          <div className="relative bg-linear-to-br from-red-600/10 to-rose-900/10 border border-red-500/20 rounded-2xl p-6 overflow-hidden">
            <div className="absolute -bottom-6 -right-6 w-28 h-28 bg-red-500/10 rounded-full blur-2xl" />
            <XCircle size={26} className="text-red-400 mb-4" />
            <div className="text-5xl font-black text-white tracking-tight">
              {cancelled.filter(a => a.slot?.date === today).length}
            </div>
            <p className="text-sm text-red-300/70 font-medium mt-1">Cancelled Today</p>
          </div>

          {/* Completion rate */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Completion Rate</span>
              <ClipboardList size={16} className="text-zinc-600" />
            </div>
            <div className="text-3xl font-black text-emerald-400 mb-3">
              {appointments?.length
                ? Math.round((completed.length / appointments.length) * 100)
                : 0}%
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-1.5">
              <div
                className="bg-linear-to-r from-emerald-400 to-teal-500 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${appointments?.length ? Math.round((completed.length / appointments.length) * 100) : 0}%` }}
              />
            </div>
            <p className="text-xs text-zinc-600 mt-2">{completed.length} of {appointments?.length ?? 0} completed</p>
          </div>
        </div>
      </div>
    </div>
  );
}