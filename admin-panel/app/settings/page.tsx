"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@derma/convex";
import { Save, Loader2, Plus, X, Clock, Calendar, CheckCircle } from "lucide-react";

interface SettingsDoc {
  workingHours: { start: string; end: string };
  slotDuration: number;
  blockedDates: string[];
}

export default function SettingsPage() {
  const settings = useQuery(api.settings.get) as SettingsDoc | null | undefined;
  const updateSettings = useMutation(api.settings.update);
  const initDefaults = useMutation(api.settings.initDefaults);

  const [form, setForm] = useState({ start: "09:00", end: "17:00", slotDuration: 30 });
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [newDate, setNewDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (settings && !initialized) {
      setForm({ start: settings.workingHours.start, end: settings.workingHours.end, slotDuration: settings.slotDuration });
      setBlockedDates(settings.blockedDates ?? []);
      setInitialized(true);
    }
  }, [settings, initialized]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateSettings({ workingHours: { start: form.start, end: form.end }, slotDuration: form.slotDuration, blockedDates });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  async function handleInit() {
    await initDefaults({});
    setInitialized(false);
  }

  function addBlockedDate() {
    if (!newDate || blockedDates.includes(newDate)) return;
    setBlockedDates(d => [...d, newDate].sort());
    setNewDate("");
  }

  function removeBlockedDate(date: string) {
    setBlockedDates(d => d.filter(x => x !== date));
  }

  const slotsPerDay = (() => {
    if (!form.slotDuration || !form.start || !form.end) return 0;
    const [sh, sm] = form.start.split(":").map(Number);
    const [eh, em] = form.end.split(":").map(Number);
    return Math.floor(((eh * 60 + em) - (sh * 60 + sm)) / form.slotDuration);
  })();

  if (settings === undefined) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-400 mb-1">Admin</p>
        <h1 className="text-2xl font-black text-white tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Configure clinic hours, slot duration, and blocked dates</p>
      </div>

      <form onSubmit={handleSave} className="space-y-4 max-w-2xl">

        {/* Working Hours */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={15} className="text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Working Hours</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500" htmlFor="start-time">
                Start Time
              </label>
              <input
                id="start-time"
                type="time"
                value={form.start}
                onChange={e => setForm(f => ({ ...f, start: e.target.value }))}
                required
                className="w-full h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500" htmlFor="end-time">
                End Time
              </label>
              <input
                id="end-time"
                type="time"
                value={form.end}
                onChange={e => setForm(f => ({ ...f, end: e.target.value }))}
                required
                className="w-full h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>
          </div>
          <p className="text-xs text-zinc-600 mt-3">Hours: {form.start} – {form.end}</p>
        </div>

        {/* Slot Duration */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={15} className="text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Slot Duration</h2>
          </div>
          <div className="flex items-center gap-4">
            <input
              id="slot-duration"
              type="number"
              min={10}
              max={120}
              step={5}
              value={form.slotDuration}
              onChange={e => setForm(f => ({ ...f, slotDuration: Number(e.target.value) }))}
              required
              className="w-32 h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
            <span className="text-sm text-zinc-500">minutes per slot</span>
          </div>
          <p className="text-xs text-zinc-600 mt-3">~{slotsPerDay} slots per day based on current hours</p>
        </div>

        {/* Blocked Dates */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={15} className="text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Blocked Dates</h2>
          </div>
          <p className="text-xs text-zinc-600 mb-4">No slots will be generated for these dates</p>

          <div className="flex gap-2 mb-4">
            <input
              id="new-blocked-date"
              type="date"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              className="flex-1 h-10 bg-zinc-800 border border-zinc-700 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
            <button
              type="button"
              onClick={addBlockedDate}
              disabled={!newDate}
              id="add-blocked-date-btn"
              className="h-10 px-4 bg-indigo-500/10 text-indigo-400 text-sm font-semibold rounded-xl ring-1 ring-indigo-500/20 hover:bg-indigo-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {blockedDates.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No blocked dates configured</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {blockedDates.map(d => (
                <div key={d} className="flex items-center gap-1.5 bg-red-500/10 text-red-400 text-xs font-semibold px-3 py-1.5 rounded-lg ring-1 ring-red-500/20">
                  {d}
                  <button
                    type="button"
                    onClick={() => removeBlockedDate(d)}
                    id={`remove-date-${d}`}
                    className="text-red-400/60 hover:text-red-400 transition-colors ml-0.5"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            id="save-settings-btn"
            className="h-10 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Settings</>}
          </button>

          {saved && (
            <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
              <CheckCircle size={15} /> Saved successfully
            </div>
          )}

          {settings === null && (
            <button
              type="button"
              onClick={handleInit}
              id="init-defaults-btn"
              className="h-10 px-4 bg-zinc-800 text-zinc-300 text-sm font-semibold rounded-xl hover:bg-zinc-700 transition-colors border border-zinc-700"
            >
              Initialize Defaults
            </button>
          )}
        </div>
      </form>
    </div>
  );
}