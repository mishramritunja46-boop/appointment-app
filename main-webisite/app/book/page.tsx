"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@derma/convex";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ChevronLeft, ChevronRight, Clock, CheckCircle, Loader2 } from "lucide-react";

function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate();
}

function formatDateStr(year: number, month: number, day: number) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDisplayDate(dateStr: string) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
    });
}

type BookingStep = "date" | "slot" | "form" | "submitting";

interface SlotDoc {
    _id: string;
    date: string;
    startTime: string;
    endTime: string;
    isBooked: boolean;
    isBlocked: boolean;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STEPS = ["date", "slot", "form"] as const;
const STEP_LABELS: Record<string, string> = { date: "Pick Date", slot: "Choose Time", form: "Your Details" };

export default function BookPage() {
    const router = useRouter();
    const today = new Date();

    const [step, setStep] = useState<BookingStep>("date");
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<SlotDoc | null>(null);
    const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "" });
    const [error, setError] = useState("");

    const availableSlots = useQuery(
        api.slots.getAvailable,
        selectedDate ? { date: selectedDate } : "skip"
    ) as SlotDoc[] | undefined;

    const bookSlot = useMutation(api.appointments.bookSlot);

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
    const todayStr = formatDateStr(today.getFullYear(), today.getMonth(), today.getDate());
    const monthName = new Date(currentYear, currentMonth, 1).toLocaleDateString("en-US", {
        month: "long", year: "numeric",
    });

    function prevMonth() {
        if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
        else setCurrentMonth(m => m - 1);
    }

    function nextMonth() {
        if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
        else setCurrentMonth(m => m + 1);
    }

    function selectDate(day: number) {
        const dateStr = formatDateStr(currentYear, currentMonth, day);
        if (dateStr < todayStr) return;
        setSelectedDate(dateStr);
        setSelectedSlot(null);
        setStep("slot");
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedSlot) return;

        // Ensure phone number has a valid format (min 10 characters, formatting allowed)
        const phonePattern = /^\+?[\d\s\-().]{10,20}$/;
        if (!phonePattern.test(form.phone)) {
            setError("Please enter a valid phone number (e.g., (555) 123-4567).");
            setStep("form");
            return;
        }

        setError("");
        setStep("submitting");
        try {
            const aptId = await bookSlot({
                slotId: selectedSlot._id as Parameters<typeof bookSlot>[0]["slotId"],
                patientName: form.name,
                patientEmail: form.email,
                patientPhone: form.phone,
                reason: form.reason,
            });
            router.push(
                `/book/confirmation?id=${aptId}&name=${encodeURIComponent(form.name)}&date=${selectedDate}&start=${selectedSlot.startTime}&end=${selectedSlot.endTime}`
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Booking failed. Please try again.");
            setStep("form");
        }
    }

    const currentStepIndex = STEPS.indexOf(step === "submitting" ? "form" : step as typeof STEPS[number]);

    return (
        <>
            <Header />

            <main className="min-h-[80vh] py-16 pb-28 bg-surface">
                <div className="max-w-4xl mx-auto px-6 lg:px-8">

                    {/* Page header */}
                    <div className="text-center mb-12">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
                            Online Booking
                        </p>
                        <h1 className="font-serif text-4xl font-bold text-text tracking-tight mb-2">
                            Book an Appointment
                        </h1>
                        <p className="text-text-muted font-light">
                            Select a date and available time slot to schedule your visit.
                        </p>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center justify-center mb-12">
                        {STEPS.map((s, i) => (
                            <div key={s} className="flex items-center">
                                <div className="flex items-center gap-2.5">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-300
                    ${i < currentStepIndex ? "bg-secondary text-white" : ""}
                    ${i === currentStepIndex ? "bg-primary text-white" : ""}
                    ${i > currentStepIndex ? "bg-border text-text-muted" : ""}
                  `}>
                                        {i + 1}
                                    </div>
                                    <span className={`text-xs font-semibold hidden sm:block transition-colors duration-300
                    ${i === currentStepIndex ? "text-primary" : "text-text-muted"}
                  `}>
                                        {STEP_LABELS[s]}
                                    </span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <div className={`w-10 h-[2px] mx-3 rounded-full transition-colors duration-300
                    ${i < currentStepIndex ? "bg-secondary" : "bg-border"}
                  `} />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Card wrapper */}
                    <div className="max-w-[620px] mx-auto">

                        {/* ── STEP 1: Date Picker ── */}
                        {step === "date" && (
                            <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
                                {/* Calendar nav */}
                                <div className="flex items-center justify-between mb-6">
                                    <button
                                        onClick={prevMonth}
                                        className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-text hover:bg-primary hover:text-white hover:border-primary transition-all duration-200"
                                    >
                                        <ChevronLeft size={17} />
                                    </button>
                                    <span className="font-serif text-base font-bold text-text">{monthName}</span>
                                    <button
                                        onClick={nextMonth}
                                        className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-text hover:bg-primary hover:text-white hover:border-primary transition-all duration-200"
                                    >
                                        <ChevronRight size={17} />
                                    </button>
                                </div>

                                {/* Day headers */}
                                <div className="grid grid-cols-7 gap-1 mb-2">
                                    {DAYS.map(d => (
                                        <span key={d} className="text-center text-[10px] font-bold text-text-muted uppercase tracking-widest py-1">
                                            {d}
                                        </span>
                                    ))}
                                </div>

                                {/* Day grid */}
                                <div className="grid grid-cols-7 gap-1">
                                    {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e-${i}`} />)}
                                    {Array.from({ length: daysInMonth }).map((_, i) => {
                                        const day = i + 1;
                                        const dateStr = formatDateStr(currentYear, currentMonth, day);
                                        const isPast = dateStr < todayStr;
                                        const isSunday = new Date(currentYear, currentMonth, day).getDay() === 0;
                                        const isDisabled = isPast || isSunday;
                                        const isSelected = selectedDate === dateStr;
                                        const isToday = dateStr === todayStr;

                                        return (
                                            <button
                                                key={day}
                                                id={`day-${dateStr}`}
                                                disabled={isDisabled}
                                                onClick={() => selectDate(day)}
                                                className={`aspect-square w-full rounded-xl text-sm font-medium flex items-center justify-center border-[1.5px] transition-all duration-150
                          ${isDisabled ? "text-[#c5bfb5] border-transparent cursor-not-allowed opacity-40" : ""}
                          ${!isDisabled && !isSelected ? "border-transparent hover:border-primary hover:text-primary hover:bg-primary/5" : ""}
                          ${isSelected ? "bg-primary text-white border-primary font-bold" : ""}
                          ${isToday && !isSelected ? "font-extrabold text-primary" : ""}
                          ${!isDisabled ? "text-text" : ""}
                        `}
                                            >
                                                {day}
                                            </button>
                                        );
                                    })}
                                </div>

                                <p className="text-center text-[11px] text-text-muted mt-5 font-light">
                                    Sundays and past dates are unavailable.
                                </p>
                            </div>
                        )}

                        {/* ── STEP 2: Slot Selection ── */}
                        {step === "slot" && selectedDate && (
                            <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
                                <div className="flex items-start gap-4 mb-7">
                                    <button
                                        onClick={() => setStep("date")}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted bg-surface border border-border px-3.5 py-2 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-all duration-200 whitespace-nowrap"
                                    >
                                        <ChevronLeft size={14} /> Back
                                    </button>
                                    <div>
                                        <h2 className="font-serif text-xl font-bold text-text">Available Slots</h2>
                                        <p className="text-sm text-text-muted font-light mt-0.5">{formatDisplayDate(selectedDate)}</p>
                                    </div>
                                </div>

                                {availableSlots === undefined ? (
                                    <div className="flex flex-col items-center gap-3 py-12 text-text-muted">
                                        <Loader2 size={28} className="animate-spin text-primary" />
                                        <p className="text-sm font-light">Loading available slots...</p>
                                    </div>
                                ) : availableSlots.length === 0 ? (
                                    <div className="flex flex-col items-center gap-4 py-12 text-center">
                                        <div className="w-16 h-16 rounded-2xl bg-primary/8 flex items-center justify-center">
                                            <Clock size={28} className="text-primary/40" />
                                        </div>
                                        <p className="text-sm text-text-muted font-light">No available slots for this date.</p>
                                        <button
                                            onClick={() => setStep("date")}
                                            className="text-xs font-bold text-primary border border-primary/30 px-5 py-2.5 rounded-full hover:bg-primary hover:text-white transition-all duration-200"
                                        >
                                            Choose Another Date
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {availableSlots.map((slot) => (
                                            <button
                                                key={slot._id}
                                                id={`slot-${slot._id}`}
                                                onClick={() => { setSelectedSlot(slot); setStep("form"); }}
                                                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border-[1.5px] text-xs font-bold transition-all duration-200
                          ${selectedSlot?._id === slot._id
                                                        ? "bg-primary text-white border-primary"
                                                        : "bg-surface text-text border-border hover:border-primary hover:text-primary hover:bg-primary/5"
                                                    }`}
                                            >
                                                <Clock size={13} />
                                                {slot.startTime} – {slot.endTime}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── STEP 3: Booking Form ── */}
                        {(step === "form" || step === "submitting") && selectedSlot && selectedDate && (
                            <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
                                <div className="flex items-start gap-4 mb-7">
                                    <button
                                        onClick={() => setStep("slot")}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted bg-surface border border-border px-3.5 py-2 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-all duration-200 whitespace-nowrap"
                                    >
                                        <ChevronLeft size={14} /> Back
                                    </button>
                                    <div>
                                        <h2 className="font-serif text-xl font-bold text-text">Your Details</h2>
                                        <p className="text-sm text-text-muted font-light mt-0.5">
                                            {formatDisplayDate(selectedDate)} · {selectedSlot.startTime} – {selectedSlot.endTime}
                                        </p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                                    {/* Name + Email row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="pt-name" className="text-xs font-bold text-text uppercase tracking-wider">
                                                Full Name *
                                            </label>
                                            <input
                                                id="pt-name"
                                                type="text"
                                                placeholder="John Smith"
                                                required
                                                value={form.name}
                                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-[#b5afa7] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="pt-email" className="text-xs font-bold text-text uppercase tracking-wider">
                                                Email Address *
                                            </label>
                                            <input
                                                id="pt-email"
                                                type="email"
                                                placeholder="john@example.com"
                                                required
                                                value={form.email}
                                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-[#b5afa7] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                                            />
                                        </div>
                                    </div>

                                    {/* Phone */}
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="pt-phone" className="text-xs font-bold text-text uppercase tracking-wider">
                                            Phone Number *
                                        </label>
                                        <input
                                            id="pt-phone"
                                            type="tel"
                                            placeholder="(555) 123-4567"
                                            required
                                            value={form.phone}
                                            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-[#b5afa7] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                                        />
                                    </div>

                                    {/* Reason */}
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="pt-reason" className="text-xs font-bold text-text uppercase tracking-wider">
                                            Reason for Visit *
                                        </label>
                                        <textarea
                                            id="pt-reason"
                                            placeholder="Briefly describe your symptoms or concerns..."
                                            required
                                            rows={4}
                                            value={form.reason}
                                            onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                                            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-[#b5afa7] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-y"
                                        />
                                    </div>

                                    {/* Error */}
                                    {error && (
                                        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 font-medium">
                                            {error}
                                        </div>
                                    )}

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        id="confirm-booking-btn"
                                        disabled={step === "submitting"}
                                        className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white py-4 rounded-full font-bold text-sm tracking-wide hover:bg-dark transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-primary/25 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
                                    >
                                        {step === "submitting" ? (
                                            <><Loader2 size={17} className="animate-spin" /> Confirming...</>
                                        ) : (
                                            <><CheckCircle size={17} /> Confirm Appointment</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        )}

                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}