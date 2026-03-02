"use client";

import Link from "next/link";
import { Star, ChevronRight } from "lucide-react";

const stats = [
  { label: "Happy Patients", value: "5,000+" },
  { label: "Years Experience", value: "15+" },
  { label: "Treatments", value: "20+" },
  { label: "Success Rate", value: "98%" },
];

export default function HeroSection() {
  return (
    <section className="relative min-h-[92vh] w-full flex items-center overflow-hidden bg-[#faf8f5]">
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large circle top-right */}
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full border border-[#2d5a3d]/8" />
        <div className="absolute -top-16 -right-16 w-[480px] h-[480px] rounded-full border border-[#2d5a3d]/6" />
        {/* Filled accent circle */}
        <div className="absolute top-20 right-[8%] w-72 h-72 rounded-full bg-[#2d5a3d]/5" />
        {/* Bottom left blob */}
        <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-[#c8a96e]/8" />
        {/* Dotted grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle, #2d5a3d 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Diagonal stripe top-left */}
        <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#2d5a3d] to-transparent opacity-20" />
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-6 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center py-24">
        {/* Left column — copy */}
        <div>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#2d5a3d]/10 border border-[#2d5a3d]/20 text-[#2d5a3d] px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase mb-8">
            <Star size={12} fill="currentColor" />
            Top-Rated Dermatologist
          </div>

          <h1 className="font-serif text-[clamp(2.8rem,5.5vw,4.2rem)] font-bold leading-[1.1] text-[#1a2e1f] mb-6 tracking-tight">
            Expert Skin Care,
            <br />
            <span className="italic text-[#2d5a3d]">Trusted</span>{" "}
            <span className="relative inline-block">
              Results
              <span className="absolute -bottom-1 left-0 w-full h-[3px] bg-[#c8a96e] rounded-full" />
            </span>
          </h1>

          <p className="text-[#4a5e50] text-lg leading-relaxed max-w-[500px] mb-10 font-light">
            Schedule your appointment with{" "}
            <strong className="font-semibold text-[#1a2e1f]">
              {process.env.NEXT_PUBLIC_DOCTOR_NAME}
            </strong>{" "}
            — board-certified dermatologist with over 15 years of experience.
            Your journey to healthy skin starts here.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-4 mb-16">
            <Link
              href="/book"
              id="hero-book-btn"
              className="inline-flex items-center gap-2 bg-[#2d5a3d] text-white px-8 py-4 rounded-full font-semibold text-sm tracking-wide hover:bg-[#1a3d28] transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-[#2d5a3d]/30"
            >
              Book Appointment <ChevronRight size={16} />
            </Link>
            <Link
              href="/appointments"
              id="hero-view-apts"
              className="inline-flex items-center gap-2 bg-transparent text-[#2d5a3d] px-8 py-4 rounded-full font-semibold text-sm tracking-wide border-2 border-[#2d5a3d] hover:bg-[#2d5a3d] hover:text-white transition-all duration-300 hover:-translate-y-0.5"
            >
              My Appointments
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-10 pt-8 border-t border-[#2d5a3d]/15">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-3xl font-bold text-[#1a2e1f] leading-none mb-1">
                  {s.value}
                </p>
                <p className="text-xs text-[#6b7e70] font-medium tracking-wide uppercase">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — visual card */}
        <div className="relative hidden lg:flex flex-col items-center justify-center">
          {/* Main doctor card */}
          <div className="relative w-full max-w-sm">
            {/* Offset accent box */}
            <div className="absolute -top-4 -right-4 w-full h-full rounded-3xl bg-[#c8a96e]/20 border border-[#c8a96e]/30" />

            <div className="relative bg-white rounded-3xl p-8 shadow-2xl shadow-[#1a2e1f]/10 border border-[#e8e0d4]">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#2d5a3d] to-[#1a3d28] flex items-center justify-center text-2xl font-bold text-white mb-6 font-serif">
                DS
              </div>

              <h3 className="font-serif text-xl font-bold text-[#1a2e1f] mb-1">
                {process.env.NEXT_PUBLIC_DOCTOR_NAME}
              </h3>
              <p className="text-[#6b7e70] text-sm mb-4">Board-Certified Dermatologist</p>

              {/* Stars */}
              <div className="flex items-center gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill="#c8a96e" color="#c8a96e" />
                ))}
                <span className="text-xs text-[#6b7e70] ml-2">5.0 (500+ reviews)</span>
              </div>

              <div className="h-px bg-[#e8e0d4] mb-6" />

              {/* Availability row */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b7e70] mb-0.5">
                    Next Available
                  </p>
                  <p className="text-sm font-bold text-[#1a2e1f]">Tomorrow — 9:30 AM</p>
                </div>
                <Link
                  href="/book"
                  className="bg-[#2d5a3d] text-white text-xs font-bold px-4 py-2.5 rounded-full hover:bg-[#1a3d28] transition-colors"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </div>

          {/* Floating stat badge */}
          <div className="absolute -bottom-4 -left-8 bg-[#2d5a3d] text-white rounded-2xl px-5 py-4 shadow-xl">
            <p className="font-serif text-2xl font-bold leading-none">98%</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/70 mt-1">
              Success Rate
            </p>
          </div>

          {/* Floating treatment badge */}
          <div className="absolute top-4 -left-12 bg-white border border-[#e8e0d4] rounded-2xl px-5 py-4 shadow-lg">
            <p className="font-serif text-2xl font-bold text-[#1a2e1f] leading-none">20+</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b7e70] mt-1">
              Treatments
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}