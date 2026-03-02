"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@derma/convex";
import { useUser, RedirectToSignIn } from "@clerk/nextjs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  CalendarDays,
  Clock,
  XCircle,
  Loader2,
  ClipboardList,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";

interface AppointmentWithSlot {
  _id: string;
  slotId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  reason: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  clerkUserId?: string;
  createdAt: number;
  slot?: { date: string; startTime: string; endTime: string } | null;
}

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });
}

const statusStyles: Record<string, string> = {
  pending:   "bg-amber-50 text-amber-700 border border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-600 border border-red-200",
  completed: "bg-blue-50 text-blue-700 border border-blue-200",
};

export default function MyAppointmentsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const appointments = useQuery(api.appointments.getByPatient) as AppointmentWithSlot[] | undefined;
  const cancelAppointment = useMutation(api.appointments.cancelAppointment);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!isLoaded) return <div className="min-h-[80vh]" />;
  if (!isSignedIn) return <RedirectToSignIn />;

  async function handleCancel(aptId: string) {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    setCancellingId(aptId);
    try {
      await cancelAppointment({
        appointmentId: aptId as Parameters<typeof cancelAppointment>[0]["appointmentId"],
      });
    } finally {
      setCancellingId(null);
    }
  }

  const active    = appointments?.filter(a => a.status !== "cancelled") ?? [];
  const cancelled = appointments?.filter(a => a.status === "cancelled") ?? [];

  return (
    <>
      <Header />

      <main className="min-h-[80vh] py-16 pb-28 bg-[#faf8f5]">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">

          {/* Page header */}
          <div className="mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2d5a3d] mb-3">
              Patient Portal
            </p>
            <h1 className="font-serif text-4xl font-bold text-[#1a2e1f] tracking-tight mb-2">
              My Appointments
            </h1>
            <p className="text-[#6b7e70] font-light">
              View and manage your upcoming and past appointments.
            </p>
          </div>

          {/* Loading */}
          {appointments === undefined && (
            <div className="flex flex-col items-center gap-4 py-24 text-[#6b7e70]">
              <Loader2 size={32} className="animate-spin text-[#2d5a3d]" />
              <p className="text-sm font-medium">Loading your appointments...</p>
            </div>
          )}

          {/* Empty state */}
          {appointments?.length === 0 && (
            <div className="flex flex-col items-center text-center gap-5 py-20 max-w-sm mx-auto">
              <div className="w-20 h-20 rounded-3xl bg-[#2d5a3d]/8 flex items-center justify-center">
                <ClipboardList size={36} className="text-[#2d5a3d]/40" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#1a2e1f] mb-2">
                  No appointments yet
                </h3>
                <p className="text-[#6b7e70] text-sm leading-relaxed font-light">
                  You haven&apos;t booked any appointments. Schedule your first visit below.
                </p>
              </div>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 bg-[#2d5a3d] text-white px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-[#1a3d28] transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-[#2d5a3d]/25"
              >
                Book an Appointment <ChevronRight size={15} />
              </Link>
            </div>
          )}

          {/* Appointment lists */}
          {appointments && appointments.length > 0 && (
            <div className="flex flex-col gap-12">
              {active.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#6b7e70] mb-5">
                    Upcoming & Active
                  </h2>
                  <div className="flex flex-col gap-4">
                    {active.map(apt => (
                      <AptCard key={apt._id} apt={apt} onCancel={handleCancel} cancellingId={cancellingId} />
                    ))}
                  </div>
                </section>
              )}

              {cancelled.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#6b7e70] mb-5">
                    Cancelled
                  </h2>
                  <div className="flex flex-col gap-4">
                    {cancelled.map(apt => (
                      <AptCard key={apt._id} apt={apt} onCancel={handleCancel} cancellingId={cancellingId} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

function AptCard({
  apt,
  onCancel,
  cancellingId,
}: {
  apt: AppointmentWithSlot;
  onCancel: (id: string) => void;
  cancellingId: string | null;
}) {
  const canCancel = apt.status === "pending" || apt.status === "confirmed";
  const isCancelling = cancellingId === apt._id;

  return (
    <div
      id={`apt-${apt._id}`}
      className="bg-white border border-[#e8e0d4] rounded-3xl px-7 py-6 hover:shadow-xl hover:shadow-[#1a2e1f]/6 hover:border-[#2d5a3d]/20 transition-all duration-300"
    >
      {/* Top row: date/time + status badge */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
        <div className="flex flex-wrap items-center gap-5">
          {apt.slot ? (
            <>
              <span className="flex items-center gap-2 text-sm font-semibold text-[#1a2e1f]">
                <CalendarDays size={14} className="text-[#2d5a3d]" />
                {formatDate(apt.slot.date)}
              </span>
              <span className="flex items-center gap-2 text-sm font-semibold text-[#1a2e1f]">
                <Clock size={14} className="text-[#2d5a3d]" />
                {apt.slot.startTime} – {apt.slot.endTime}
              </span>
            </>
          ) : (
            <span className="text-sm text-[#6b7e70]">Slot information unavailable</span>
          )}
        </div>

        <span className={`text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full ${statusStyles[apt.status]}`}>
          {apt.status}
        </span>
      </div>

      {/* Reason */}
      <p className="text-sm text-[#6b7e70] leading-relaxed font-light mb-4">
        {apt.reason}
      </p>

      {/* Cancel button */}
      {canCancel && (
        <button
          id={`cancel-${apt._id}`}
          onClick={() => onCancel(apt._id)}
          disabled={isCancelling}
          className="inline-flex items-center gap-2 text-xs font-bold text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-full transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isCancelling ? (
            <><Loader2 size={13} className="animate-spin" /> Cancelling...</>
          ) : (
            <><XCircle size={13} /> Cancel Appointment</>
          )}
        </button>
      )}
    </div>
  );
}