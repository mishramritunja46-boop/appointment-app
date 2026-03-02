"use client";

import Link from "next/link";
import { CalendarDays, Heart, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1a2e1f] text-gray-300 mt-20">
      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-6 lg:px-16 py-16 grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-12">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 bg-gradient-to-br from-[#c8a96e] to-[#b8925a] rounded-xl flex items-center justify-center text-white shrink-0">
              <CalendarDays size={18} />
            </div>
            <span className="text-white font-bold text-base font-serif">
              {process.env.NEXT_PUBLIC_DOCTOR_NAME} Dermatology
            </span>
          </div>
          <p className="text-sm leading-relaxed text-gray-400 max-w-[280px] font-light">
            Providing expert dermatological care with a personal touch. Your skin health is our priority.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-1">
            Quick Links
          </h4>
          {[
            { label: "Home", href: "/" },
            { label: "Book Appointment", href: "/book" },
            { label: "My Appointments", href: "/appointments" },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-gray-400 hover:text-[#c8a96e] transition-colors duration-200"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-1">
            Contact
          </h4>
          <p className="flex items-center gap-2 text-sm text-gray-400">
            <Phone size={14} className="text-[#c8a96e] shrink-0" />
            (555) 123-4567
          </p>
          <p className="flex items-start gap-2 text-sm text-gray-400">
            <MapPin size={14} className="text-[#c8a96e] shrink-0 mt-0.5" />
            123 Medical Plaza, Suite 200
          </p>
          <p className="text-sm text-gray-400 pl-5">Mon–Sat: 9:00 AM – 5:00 PM</p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 px-6 py-5">
        <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500">
          © 2024 {process.env.NEXT_PUBLIC_DOCTOR_NAME} Dermatology. Made with
          <Heart size={12} fill="#c8a96e" color="#c8a96e" />
          for better skin care.
        </p>
      </div>
    </footer>
  );
}