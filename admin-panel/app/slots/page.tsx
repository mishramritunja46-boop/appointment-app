"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@derma/convex";
import { useAuth } from "@clerk/nextjs";
import { Loader2, RefreshCw, Lock, Unlock, CalendarDays, Plus, Trash2 } from "lucide-react";

interface SettingsDoc {
  workingHours: { start: string; end: string };
  slotDuration: number;
  blockedDates: string[];
}

function today() { return new Date().toISOString().split("T")[0]; }
function nextWeek() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
}

export default function SlotsPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const skip = !isLoaded || !isSignedIn;
  const settings = useQuery(api.settings.get, skip ? "skip" : {}) as SettingsDoc | null | undefined;
  const generateSlots = useMutation(api.slots.generateSlots);
  const deleteSlotsForDate = useMutation(api.slots.deleteSlotsForDate);
  const getAllSlots = useQuery(api.slots.getAllSlots, skip ? "skip" : {});
  const blockSlotMut = useMutation(api.slots.blockSlot);
  const unblockSlotMut = useMutation(api.slots.unblockSlot);

  const [genStart, setGenStart] = useState(today());
  const [genEnd, setGenEnd] = useState(nextWeek());
  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [selectedDate, setSelectedDate] = useState(today());
  const [processingSlotId, setProcessingSlotId] = useState<string | null>(null);
  const [deletingDate, setDeletingDate] = useState<string | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    setGenResult(null);
    try {
      const result = await generateSlots({ startDate: genStart, endDate: genEnd });
      setGenResult({ type: "success", msg: result.created.length > 0 ? `Generated: ${result.created.join(", ")}` : "No new dates — slots may already exist" });
    } catch (e: unknown) {
      setGenResult({ type: "error", msg: e instanceof Error ? e.message : "Failed to generate slots" });
    } finally {
      setGenerating(false);
    }
  }

  async function handleDeleteDate(date: string) {
    if (!confirm(`Delete all unbooked slots for ${date}?`)) return;
    setDeletingDate(date);
    try { await deleteSlotsForDate({ date }); } finally { setDeletingDate(null); }
  }

  const slotsForDate = getAllSlots?.filter(s => s.date === selectedDate) ?? [];
  const uniqueDates = [...new Set(getAllSlots?.map(s => s.date) ?? [])].sort();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-400 mb-1">Admin</p>
        <h1 className="text-2xl font-black text-white tracking-tight">Slot Management</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Generate, view and block appointment slots</p>
      </div>

      <div className="grid grid-cols-[300px_1fr] gap-5 max-lg:grid-cols-1">

        {/* Left panel */}
        <div className="space-y-4">

          {/* Generate */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Plus size={14} className="text-indigo-400" />
              <h2 className="text-sm font-bold text-white">Generate Slots</h2>
            </div>

            {settings === undefined ? (
              <div className="flex justify-center py-6">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-zinc-600 bg-zinc-800/50 px-3 py-2 rounded-lg">
                  {settings?.workingHours.start ?? "09:00"} – {settings?.workingHours.end ?? "17:00"} · {settings?.slotDuration ?? 30} min
                </p>
                <div className="space-y-1.5">
                  <label className="text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500">Start Date</label>
                  <input
                    id="gen-start"
                    type="date"
                    value={genStart}
                    onChange={e => setGenStart(e.target.value)}
                    className="w-full h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500">End Date</label>
                  <input
                    id="gen-end"
                    type="date"
                    value={genEnd}
                    onChange={e => setGenEnd(e.target.value)}
                    className="w-full h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                  />
                </div>
                <button
                  id="generate-slots-btn"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {generating ? <><Loader2 size={14} className="animate-spin" /> Generating...</> : <><RefreshCw size={14} /> Generate</>}
                </button>
                {genResult && (
                  <p className={`text-xs px-3 py-2.5 rounded-xl font-medium ${genResult.type === "error" ? "bg-red-500/10 text-red-400 ring-1 ring-red-500/20" : "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"}`}>
                    {genResult.msg}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Date list */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays size={14} className="text-indigo-400" />
              <h2 className="text-sm font-bold text-white">Available Dates</h2>
            </div>

            {getAllSlots === undefined ? (
              <div className="flex justify-center py-6">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : uniqueDates.length === 0 ? (
              <p className="text-xs text-zinc-600 italic">No slots generated yet</p>
            ) : (
              <div className="space-y-1 max-h-72 overflow-y-auto">
                {uniqueDates.map(d => {
                  const daySlots = getAllSlots.filter(s => s.date === d);
                  const booked = daySlots.filter(s => s.isBooked).length;
                  const isActive = selectedDate === d;
                  return (
                    <div
                      key={d}
                      id={`date-${d}`}
                      onClick={() => setSelectedDate(d)}
                      className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${isActive ? "bg-indigo-500/10 ring-1 ring-indigo-500/20" : "hover:bg-zinc-800/50"}`}
                    >
                      <div>
                        <span className={`text-sm font-semibold ${isActive ? "text-indigo-300" : "text-zinc-300"}`}>{d}</span>
                        <span className="text-xs text-zinc-600 ml-2">{booked}/{daySlots.length}</span>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); handleDeleteDate(d); }}
                        disabled={deletingDate === d}
                        id={`delete-date-${d}`}
                        className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        {deletingDate === d ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right — Slots grid */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-bold text-white">Slots — {selectedDate}</h2>
            <div className="flex items-center gap-3">
              {[
                { cls: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20", label: "Free" },
                { cls: "bg-red-500/10 text-red-400 ring-red-500/20", label: "Blocked" },
                { cls: "bg-indigo-500/10 text-indigo-400 ring-indigo-500/20", label: "Booked" },
              ].map(l => (
                <span key={l.label} className={`text-[0.65rem] font-bold px-2 py-0.5 rounded-md ring-1 ${l.cls}`}>{l.label}</span>
              ))}
            </div>
          </div>
          <p className="text-xs text-zinc-600 mb-5">Click a slot to block or unblock it</p>

          {getAllSlots === undefined ? (
            <div className="flex justify-center py-16">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : slotsForDate.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center">
                <CalendarDays size={20} className="text-zinc-600" />
              </div>
              <p className="text-sm text-zinc-600">No slots for this date</p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
              {slotsForDate.map(slot => {
                const state = slot.isBooked ? "booked" : slot.isBlocked ? "blocked" : "free";
                const styles = {
                  free: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20 hover:bg-emerald-500/20 cursor-pointer",
                  blocked: "bg-red-500/10 text-red-400 ring-1 ring-red-500/20 hover:bg-red-500/20 cursor-pointer",
                  booked: "bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/20 cursor-not-allowed opacity-60",
                };
                return (
                  <div
                    key={slot._id}
                    id={`slot-${slot._id}`}
                    title={slot.isBooked ? "Booked" : slot.isBlocked ? "Click to unblock" : "Click to block"}
                    onClick={async () => {
                      if (slot.isBooked) return;
                      setProcessingSlotId(slot._id);
                      try {
                        if (slot.isBlocked) await unblockSlotMut({ slotId: slot._id as Parameters<typeof unblockSlotMut>[0]["slotId"] });
                        else await blockSlotMut({ slotId: slot._id as Parameters<typeof blockSlotMut>[0]["slotId"] });
                      } finally { setProcessingSlotId(null); }
                    }}
                    className={`flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${styles[state]}`}
                  >
                    {processingSlotId === slot._id ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : state === "blocked" ? (
                      <Lock size={11} />
                    ) : state === "free" ? (
                      <Unlock size={11} className="opacity-40" />
                    ) : null}
                    {slot.startTime}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}