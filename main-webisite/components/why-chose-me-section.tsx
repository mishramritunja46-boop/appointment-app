"use client";

import Link from "next/link";
import { Shield, Clock, Star, CalendarDays } from "lucide-react";

const pillars = [
  {
    icon: Shield,
    title: "Board-Certified Specialist",
    desc: "Fully certified in dermatology with continuous education in the latest treatments.",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    desc: "Online booking available 24/7. Real-time slot availability with instant confirmation.",
  },
  {
    icon: Star,
    title: "Personalized Care Plans",
    desc: "Every patient gets a tailored treatment plan designed for their unique skin needs.",
  },
  {
    icon: CalendarDays,
    title: "Easy Follow-Ups",
    desc: "Manage your appointments online — book, view, and cancel with ease.",
  },
];

export default function WhyChooseSection() {
  return (
    <section className="py-28 bg-[#1a2e1f] relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full border border-white/5 translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#2d5a3d]/40 -translate-x-1/3 translate-y-1/3" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-16">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-20">
          <p className="text-xs font-bold uppercase tracking-widest text-[#c8a96e] mb-4">
            Why Choose Us
          </p>
          <h2 className="font-serif text-[clamp(1.9rem,3.5vw,2.8rem)] font-bold text-white leading-tight tracking-tight">
            Patient-First <span className="italic text-[#c8a96e]">Dermatology</span>
          </h2>
        </div>

        {/* Two columns: pillars + doctor card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 hover:border-[#c8a96e]/30 transition-all duration-300"
                >
                  <div className="w-10 h-10 bg-[#c8a96e]/15 rounded-xl flex items-center justify-center text-[#c8a96e] mb-4 group-hover:bg-[#c8a96e]/25 transition-colors">
                    <Icon size={18} />
                  </div>
                  <h4 className="font-serif text-sm font-bold text-white mb-2 leading-tight">
                    {p.title}
                  </h4>
                  <p className="text-white/50 text-xs leading-relaxed font-light">{p.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Doctor card cluster */}
          <div className="relative flex flex-col gap-4">
            {/* Profile card */}
            <div className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-3xl p-8 flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#c8a96e] to-[#b8925a] flex items-center justify-center text-2xl font-bold text-white shrink-0 font-serif">
                DS
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-white mb-1">
                  {process.env.NEXT_PUBLIC_DOCTOR_NAME}
                </h3>
                <p className="text-white/50 text-sm mb-3">Board-Certified Dermatologist</p>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} fill="#c8a96e" color="#c8a96e" />
                  ))}
                  <span className="text-white/40 text-xs ml-2">5.0 · 500+ reviews</span>
                </div>
              </div>
            </div>

            {/* Availability card */}
            <div className="bg-[#2d5a3d]/60 border border-[#c8a96e]/20 rounded-3xl p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#c8a96e]/20 flex items-center justify-center">
                  <CalendarDays size={18} className="text-[#c8a96e]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-0.5">
                    Next Available
                  </p>
                  <p className="text-sm font-bold text-white">Tomorrow — 9:30 AM</p>
                </div>
              </div>
              <Link
                href="/book"
                className="bg-[#c8a96e] text-[#1a2e1f] text-xs font-bold px-5 py-3 rounded-full hover:bg-[#b8925a] transition-colors whitespace-nowrap"
              >
                Book Now
              </Link>
            </div>

            {/* Trust badges row */}
            <div className="grid grid-cols-3 gap-3">
              {["15+ Years", "5,000+ Patients", "20+ Treatments"].map((t) => (
                <div
                  key={t}
                  className="bg-white/5 border border-white/8 rounded-2xl py-4 px-3 text-center"
                >
                  <p className="text-white/60 text-xs font-medium">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}