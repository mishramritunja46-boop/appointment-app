"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  Settings,
  Activity,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/slots", icon: CalendarDays, label: "Slots" },
    { href: "/appointments", icon: ClipboardList, label: "Appointments" },
    { href: "/patients", icon: Users, label: "Patients" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="fixed top-0 left-0 bottom-0 w-[260px] flex flex-col z-50 overflow-hidden">
      
      {/* Glass background */}
      <div className="absolute inset-0 bg-linear-to-b from-zinc-950 via-zinc-950 to-zinc-900 border-r border-white/[0.05]" />
      
      {/* Subtle top glow */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-linear-to-r from-transparent via-indigo-500/50 to-transparent" />
      
      {/* Ambient glow blob */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col h-full px-3 py-5">

        {/* Logo */}
        <div className="flex items-center gap-3 px-3 mb-8">
          <div className="relative w-9 h-9 shrink-0">
            <div className="absolute inset-0 bg-indigo-500 rounded-xl blur-md opacity-50" />
            <div className="relative w-9 h-9 bg-linear-to-br from-indigo-400 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-xl">
              <Activity size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div>
            <div className="text-[1rem] font-black text-white tracking-tight leading-none">
              DermaCare
            </div>
            <div className="text-[0.65rem] font-bold text-indigo-400/80 uppercase tracking-[0.12em] mt-[3px]">
              Admin Console
            </div>
          </div>
        </div>

        {/* Section label */}
        <div className="flex items-center gap-2 px-3 mb-2">
          <div className="h-[1px] w-3 bg-zinc-700" />
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.15em] text-zinc-600">
            Navigation
          </span>
          <div className="h-[1px] flex-1 bg-zinc-700/50" />
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-0.5 flex-1 mt-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                id={`sidebar-${label.toLowerCase()}`}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[0.875rem] font-medium transition-all duration-200 ${
                  active
                    ? "text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {/* Active background */}
                {active && (
                  <>
                    <div className="absolute inset-0 bg-linear-to-r from-indigo-500/15 via-indigo-500/5 to-transparent rounded-xl" />
                    <div className="absolute inset-0 border border-indigo-500/20 rounded-xl" />
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-linear-to-b from-indigo-400 to-indigo-600 rounded-r-full shadow-[0_0_12px_rgba(99,102,241,0.9)]" />
                  </>
                )}

                {/* Hover background */}
                {!active && (
                  <div className="absolute inset-0 bg-white/0 hover:bg-white/[0.03] rounded-xl transition-colors duration-200" />
                )}

                {/* Icon */}
                <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-indigo-500/20 text-indigo-400"
                    : "bg-zinc-800/50 text-zinc-500 group-hover:bg-zinc-800 group-hover:text-zinc-300"
                }`}>
                  <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                </div>

                <span className="relative z-10 font-semibold tracking-tight">{label}</span>

                {/* Active dot */}
                {active && (
                  <div className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(129,140,248,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="h-[1px] bg-linear-to-r from-transparent via-zinc-800 to-transparent mx-3 mb-4" />

        {/* Footer */}
        <div className="px-3 space-y-3">
          {/* System status */}
          <div className="flex items-center justify-between bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2.5">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-60" />
              </div>
              <span className="text-xs font-semibold text-zinc-400">System Online</span>
            </div>
            <span className="text-[0.6rem] font-bold text-zinc-600 uppercase tracking-wider">Live</span>
          </div>

          {/* Version badge */}
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-[0.65rem] text-zinc-700 font-medium">DermaCare Admin</span>
            <span className="text-[0.6rem] bg-zinc-800 text-zinc-600 px-1.5 py-0.5 rounded-md font-bold">v1.0</span>
          </div>
        </div>
      </div>
    </aside>
  );
}