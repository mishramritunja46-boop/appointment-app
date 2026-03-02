"use client";

import { Microscope, Sun, Zap, HeartPulse } from "lucide-react";

const services = [
  {
    icon: Microscope,
    title: "Skin Examinations",
    desc: "Comprehensive skin checks and mole mapping for early detection and peace of mind.",
    tag: "Diagnostic",
  },
  {
    icon: Sun,
    title: "Acne Treatment",
    desc: "Advanced clinical solutions for persistent acne — tailored to your skin type.",
    tag: "Therapeutic",
  },
  {
    icon: Zap,
    title: "Laser Therapy",
    desc: "State-of-the-art laser treatments for pigmentation, scars, and skin rejuvenation.",
    tag: "Advanced",
  },
  {
    icon: HeartPulse,
    title: "Eczema & Psoriasis",
    desc: "Long-term management plans for chronic skin conditions using proven therapies.",
    tag: "Chronic Care",
  },
];

export default function ServicesSection() {
  return (
    <section className="py-28 bg-[#faf8f5] relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[#2d5a3d]/4 translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-16">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2d5a3d] mb-3">
              What We Offer
            </p>
            <h2 className="font-serif text-[clamp(1.9rem,3.5vw,2.8rem)] font-bold text-[#1a2e1f] leading-tight tracking-tight max-w-md">
              Comprehensive <span className="italic">Dermatology</span> Services
            </h2>
          </div>
          <p className="text-[#4a5e50] text-base leading-relaxed max-w-sm font-light">
            From routine skin checks to advanced laser treatments — complete
            dermatological care in a welcoming environment.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="group relative bg-white border border-[#e8e0d4] rounded-3xl p-7 hover:-translate-y-2 transition-all duration-400 hover:shadow-2xl hover:shadow-[#1a2e1f]/8 hover:border-[#2d5a3d]/30 cursor-default"
              >
                {/* Card index number — decorative */}
                <span className="absolute top-6 right-6 font-serif text-5xl font-bold text-[#f0ebe3] group-hover:text-[#2d5a3d]/10 transition-colors leading-none select-none">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Tag pill */}
                <span className="inline-block bg-[#2d5a3d]/8 text-[#2d5a3d] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-6">
                  {s.tag}
                </span>

                {/* Icon */}
                <div className="w-12 h-12 bg-[#1a2e1f] rounded-2xl flex items-center justify-center text-[#c8a96e] mb-5 group-hover:bg-[#2d5a3d] transition-colors">
                  <Icon size={22} />
                </div>

                <h3 className="font-serif text-lg font-bold text-[#1a2e1f] mb-3 leading-tight">
                  {s.title}
                </h3>
                <p className="text-sm text-[#6b7e70] leading-relaxed font-light">{s.desc}</p>

                {/* Bottom accent bar */}
                <div className="absolute bottom-0 left-7 right-7 h-[2px] bg-[#c8a96e] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}