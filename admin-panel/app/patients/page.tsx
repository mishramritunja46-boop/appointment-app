"use client";

import { useQuery } from "convex/react";
import { api } from "@derma/convex";
import { useAuth } from "@clerk/nextjs";
import { Search, History, User, Phone, Mail, FileText, X } from "lucide-react";
import { useState } from "react";

interface Patient {
  _id: string;
  name: string;
  email: string;
  phone: string;
  history: string[];
  clerkUserId?: string;
}

export default function PatientsPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const skip = !isLoaded || !isSignedIn;
  const patients = useQuery(api.patients.getAll, skip ? "skip" : {}) as Patient[] | undefined;
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Patient | null>(null);

  const filtered = patients?.filter(p => {
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q) || p.phone.includes(q);
  }) ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-400 mb-1">Admin</p>
        <h1 className="text-2xl font-black text-white tracking-tight">Patient Registry</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Directory of all clinic patients and their history</p>
      </div>

      <div className={`grid gap-5 transition-all duration-300 ${selected ? "grid-cols-[1fr_380px]" : "grid-cols-1"}`}>

        {/* Left — Table */}
        <div className="space-y-4 min-w-0">
          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input
              id="search-patients"
              className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-colors"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {patients === undefined ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-zinc-500">Loading patients...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
              <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center">
                <User size={24} className="text-zinc-600" />
              </div>
              <p className="text-sm font-semibold text-zinc-400">No patients found</p>
            </div>
          ) : (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Patient</th>
                      <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">Contact</th>
                      <th className="text-left text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500 px-5 py-3.5">History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {filtered.map(p => {
                      const isSelected = p._id === selected?._id;
                      return (
                        <tr
                          key={p._id}
                          id={`patient-${p._id}`}
                          onClick={() => setSelected(isSelected ? null : p)}
                          className={`cursor-pointer transition-colors duration-150 ${isSelected ? "bg-indigo-500/5 border-l-2 border-indigo-500" : "hover:bg-zinc-800/30"}`}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-sm font-black ring-1 ring-indigo-500/20 shrink-0">
                                {p.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-sm font-bold text-white">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-sm text-zinc-400">{p.email}</p>
                            <p className="text-xs text-zinc-600 mt-0.5">{p.phone}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg ${p.history.length > 0 ? "bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20" : "bg-zinc-800 text-zinc-500"}`}>
                              <History size={11} />
                              {p.history.length} {p.history.length === 1 ? "file" : "files"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right — Detail Panel */}
        {selected && (
          <div className="sticky top-24 self-start bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
            {/* Panel header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-zinc-800">
              <div>
                <p className="text-sm font-bold text-white">Clinical Profile</p>
                <p className="text-xs text-zinc-500 mt-0.5">Patient records & history</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-zinc-800 text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-all border border-zinc-700"
              >
                <X size={13} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Avatar + name */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center text-xl font-black shadow-lg shadow-indigo-500/20 shrink-0">
                  {selected.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-base font-black text-white">{selected.name}</p>
                  <p className="text-[0.65rem] text-zinc-600 font-mono mt-0.5">{selected._id.slice(0, 12)}...</p>
                </div>
              </div>

              {/* Contact info */}
              <div className="bg-zinc-800/50 border border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Mail size={14} className="text-indigo-400 shrink-0" />
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-zinc-600">Email</p>
                    <p className="text-sm text-white font-medium">{selected.email}</p>
                  </div>
                </div>
                <div className="h-px bg-zinc-800" />
                <div className="flex items-center gap-3">
                  <Phone size={14} className="text-indigo-400 shrink-0" />
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-zinc-600">Phone</p>
                    <p className="text-sm text-white font-medium">{selected.phone}</p>
                  </div>
                </div>
              </div>

              {/* History */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={13} className="text-zinc-500" />
                  <p className="text-[0.7rem] font-bold uppercase tracking-wider text-zinc-500">Medical Notes</p>
                </div>
                {selected.history.length === 0 ? (
                  <div className="text-center py-8 bg-zinc-800/30 border border-dashed border-zinc-800 rounded-xl">
                    <p className="text-xs text-zinc-600">No records found</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selected.history.map((note, i) => (
                      <div key={i} className="bg-zinc-800/40 border-l-2 border-indigo-500 rounded-r-xl px-3 py-2.5">
                        <p className="text-sm text-zinc-300 leading-relaxed">{note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}