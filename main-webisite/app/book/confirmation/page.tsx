"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckCircle, CalendarDays, Clock, ChevronRight } from "lucide-react";
import { Suspense } from "react";

function ConfirmationContent() {
    const params = useSearchParams();
    const name = params.get("name") ?? "Patient";
    const date = params.get("date") ?? "";
    const start = params.get("start") ?? "";
    const end = params.get("end") ?? "";
    const id = params.get("id") ?? "";

    const displayDate = date
        ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "";

    return (
        <main className="confirmation-main">
            <div className="container">
                <div className="confirmation-card card animate-fade-up">
                    <div className="success-icon">
                        <CheckCircle size={48} color="var(--color-accent)" />
                    </div>
                    <h1>Appointment Confirmed!</h1>
                    <p className="subtitle">
                        Thank you, <strong>{name}</strong>! Your appointment has been successfully booked.
                        We&apos;ll confirm it shortly.
                    </p>

                    <div className="details-grid">
                        <div className="detail-item">
                            <CalendarDays size={18} color="var(--color-primary)" />
                            <div>
                                <span className="detail-label">Date</span>
                                <span className="detail-value">{displayDate}</span>
                            </div>
                        </div>
                        <div className="detail-item">
                            <Clock size={18} color="var(--color-primary)" />
                            <div>
                                <span className="detail-label">Time</span>
                                <span className="detail-value">{start} – {end}</span>
                            </div>
                        </div>
                    </div>

                    {id && (
                        <p className="booking-id">
                            Booking Reference: <code>#{id.slice(-8).toUpperCase()}</code>
                        </p>
                    )}

                    <div className="confirmation-actions">
                        <Link href="/appointments" className="btn-primary" id="view-my-apts-btn">
                            View My Appointments <ChevronRight size={18} />
                        </Link>
                        <Link href="/" className="btn-secondary" id="back-home-btn">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .confirmation-main { min-height: 80vh; display: flex; align-items: center; padding: 80px 0; }
        .confirmation-card { max-width: 560px; margin: 0 auto; text-align: center; padding: 48px 40px; }
        .success-icon { display: flex; justify-content: center; margin-bottom: 20px; }
        h1 { font-size: 1.8rem; font-weight: 800; color: var(--color-text); margin-bottom: 12px; }
        .subtitle { color: var(--color-text-muted); font-size: 0.95rem; line-height: 1.7; margin-bottom: 32px; }
        .details-grid { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; text-align: left; }
        .detail-item { display: flex; align-items: flex-start; gap: 12px; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 16px; }
        .detail-item > div { display: flex; flex-direction: column; gap: 3px; }
        .detail-label { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted); }
        .detail-value { font-size: 0.95rem; font-weight: 600; color: var(--color-text); }
        .booking-id { font-size: 0.8rem; color: var(--color-text-muted); margin-bottom: 32px; }
        .booking-id code { font-family: monospace; color: var(--color-primary); font-weight: 700; }
        .confirmation-actions { display: flex; flex-direction: column; gap: 12px; align-items: center; }
        .confirmation-actions a { min-width: 240px; justify-content: center; }
      `}</style>
        </main>
    );
}

export default function ConfirmationPage() {
    return (
        <>
            <Header />
            <Suspense fallback={<div style={{ minHeight: "80vh" }} />}>
                <ConfirmationContent />
            </Suspense>
            <Footer />
        </>
    );
}
