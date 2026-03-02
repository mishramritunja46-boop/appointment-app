"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@derma/convex";
import { useAuth } from "@clerk/nextjs";
import { XCircle, CheckCircle, Trash2, Search, ChevronDown, Loader2, CalendarCheck } from "lucide-react";

const STATUS_OPTIONS = ["all", "pending", "confirmed", "cancelled", "completed"] as const;
type StatusFilter = typeof STATUS_OPTIONS[number];

interface AptWithSlot {
    _id: string;
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    reason: string;
    status: "pending" | "confirmed" | "cancelled" | "completed";
    createdAt: number;
    slot?: { date: string; startTime: string; endTime: string } | null;
}

function formatDate(dateStr: string) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const statusStyles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20",
    confirmed: "bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/20",
    completed: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20",
    cancelled: "bg-red-500/10 text-red-400 ring-1 ring-red-500/20",
};

export default function AdminAppointmentsPage() {
    const { isLoaded, isSignedIn } = useAuth();
    const skip = !isLoaded || !isSignedIn;
    const appointments = useQuery(api.appointments.getAll, skip ? "skip" : {}) as AptWithSlot[] | undefined;
    const cancelAppointment = useMutation(api.appointments.cancelAppointment);
    const confirmAppointment = useMutation(api.appointments.confirmAppointment);
    const markCompleted = useMutation(api.appointments.markCompleted);
    const deleteAppointment = useMutation(api.appointments.deleteAppointment);

    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [search, setSearch] = useState("");
    const [processingId, setProcessingId] = useState<string | null>(null);

    async function runAction(id: string, fn: () => Promise<any>) {
        setProcessingId(id);
        try { await fn(); } finally { setProcessingId(null); }
    }

    const filtered = appointments?.filter(a => {
        if (statusFilter !== "all" && a.status !== statusFilter) return false;
        if (search) {
            const q = search.toLowerCase();
            return a.patientName.toLowerCase().includes(q) || a.patientEmail.toLowerCase().includes(q);
        }
        return true;
    }) ?? [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-400 mb-1">Admin</p>
                <h1 className="text-2xl font-black text-white tracking-tight">Appointments</h1>
                <p className="text-sm text-zinc-500 mt-0.5">Manage and monitor all patient sessions</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    <input
                        id="search-appointments"
                        className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-colors"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="relative min-w-[180px]">
                    <select
                        id="status-filter"
                        className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-xl pl-3 pr-8 text-sm text-white appearance-none focus:outline-none focus:border-indigo-500/50 transition-colors cursor-pointer"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as StatusFilter)}
                    >
                        {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s === "all" ? "All Statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                </div>

                <div className="ml-auto bg-indigo-500/10 text-indigo-400 text-xs font-bold px-3 py-2 rounded-lg ring-1 ring-indigo-500/20 whitespace-nowrap">
                    {appointments ? `${filtered.length} results` : "Loading..."}
                </div>
            </div>

            {/* Content */}
            {appointments === undefined ? (
                <div className="flex flex-col items-center justify-center py-24 gap-3">
                    <Loader2 size={24} className="text-indigo-400 animate-spin" />
                    <span className="text-sm text-zinc-500 font-medium">Loading records...</span>
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                    <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center">
                        <CalendarCheck size={24} className="text-zinc-600" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-zinc-400">No appointments found</p>
                        <p className="text-xs text-zinc-600 mt-1">Try adjusting your filters or search</p>
                    </div>
                </div>
            ) : (
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-zinc-800">
                                    <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Patient</th>
                                    <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Date & Time</th>
                                    <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Reason</th>
                                    <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Status</th>
                                    <th className="text-right text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50">
                                {filtered.map(apt => (
                                    <tr key={apt._id} id={`apt-row-${apt._id}`} className="group hover:bg-zinc-800/30 transition-colors duration-150">
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-bold text-white">{apt.patientName}</p>
                                            <p className="text-xs text-zinc-500 mt-0.5">{apt.patientEmail}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            {apt.slot ? (
                                                <>
                                                    <p className="text-sm font-semibold text-white">{formatDate(apt.slot.date)}</p>
                                                    <p className="text-xs text-zinc-500 mt-0.5">{apt.slot.startTime} – {apt.slot.endTime}</p>
                                                </>
                                            ) : (
                                                <span className="text-xs text-zinc-600 italic">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 max-w-[200px]">
                                            <p className="text-sm text-zinc-400 truncate">{apt.reason}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg capitalize ${statusStyles[apt.status] ?? "bg-zinc-800 text-zinc-400"}`}>
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {processingId === apt._id ? (
                                                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-lg">
                                                        <Loader2 size={13} className="animate-spin" /> Processing
                                                    </div>
                                                ) : (
                                                    <>
                                                        {apt.status === "pending" && (
                                                            <button
                                                                id={`confirm-${apt._id}`}
                                                                aria-label="Confirm"
                                                                onClick={() => runAction(apt._id, () => confirmAppointment({ appointmentId: apt._id as Parameters<typeof confirmAppointment>[0]["appointmentId"] }))}
                                                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 hover:bg-emerald-500/15 hover:text-emerald-400 transition-all duration-200 border border-zinc-700 hover:border-emerald-500/30"
                                                            >
                                                                <CheckCircle size={14} />
                                                            </button>
                                                        )}
                                                        {(apt.status === "pending" || apt.status === "confirmed") && (
                                                            <>
                                                                <button
                                                                    id={`complete-${apt._id}`}
                                                                    aria-label="Mark completed"
                                                                    onClick={() => runAction(apt._id, () => markCompleted({ appointmentId: apt._id as Parameters<typeof markCompleted>[0]["appointmentId"] }))}
                                                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 hover:bg-indigo-500/15 hover:text-indigo-400 transition-all duration-200 border border-zinc-700 hover:border-indigo-500/30"
                                                                >
                                                                    <CheckCircle size={14} fill="currentColor" strokeWidth={1} />
                                                                </button>
                                                                <button
                                                                    id={`cancel-${apt._id}`}
                                                                    aria-label="Cancel"
                                                                    onClick={() => runAction(apt._id, () => cancelAppointment({ appointmentId: apt._id as Parameters<typeof cancelAppointment>[0]["appointmentId"] }))}
                                                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 hover:bg-amber-500/15 hover:text-amber-400 transition-all duration-200 border border-zinc-700 hover:border-amber-500/30"
                                                                >
                                                                    <XCircle size={14} />
                                                                </button>
                                                            </>
                                                        )}
                                                        <button
                                                            id={`delete-${apt._id}`}
                                                            aria-label="Delete"
                                                            onClick={() => { if (confirm("Delete this appointment permanently?")) runAction(apt._id, () => deleteAppointment({ appointmentId: apt._id as Parameters<typeof deleteAppointment>[0]["appointmentId"] })); }}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 hover:bg-red-500/15 hover:text-red-400 transition-all duration-200 border border-zinc-700 hover:border-red-500/30"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}