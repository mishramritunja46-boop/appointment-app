"use client";

import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";

export default function CTASection() {
  return (
    <section className="py-24 bg-[#faf8f5] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-16">
        <div className="relative bg-[#c8a96e] rounded-[2.5rem] px-10 py-16 overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10">
          {/* Decorative circles */}
          <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full border-[40px] border-white/10 pointer-events-none" />
          <div className="absolute -bottom-20 -left-10 w-60 h-60 rounded-full bg-[#1a2e1f]/10 pointer-events-none" />

          {/* Text */}
          <div className="relative text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white/20 text-[#1a2e1f] text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-5">
              <Clock size={12} />
              Under 2 Minutes
            </div>
            <h2 className="font-serif text-[clamp(1.7rem,3vw,2.5rem)] font-bold text-[#1a2e1f] leading-tight tracking-tight mb-3">
              Ready to Start Your Skin
              <br />
              <span className="italic">Health Journey?</span>
            </h2>
            <p className="text-[#1a2e1f]/70 text-base font-light max-w-sm">
              Book your appointment online — no phone calls needed.
            </p>
          </div>

          {/* CTA button */}
          <div className="relative shrink-0">
            <Link
              href="/book"
              id="cta-book-btn"
              className="inline-flex items-center gap-3 bg-[#1a2e1f] text-white px-9 py-5 rounded-full font-semibold text-sm tracking-wide hover:bg-[#0f1f12] transition-all duration-300 hover:-translate-y-1 shadow-2xl shadow-[#1a2e1f]/40 group"
            >
              Book Your Appointment
              <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <ChevronRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}