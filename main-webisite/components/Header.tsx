"use client";

import Link from "next/link";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { CalendarDays, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-100 bg-white/90 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-[70px]">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-gray-900 no-underline">
          <div className="w-[38px] h-[38px] bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center text-white shrink-0">
            <CalendarDays size={20} />
          </div>
          <span>{process.env.NEXT_PUBLIC_DOCTOR_NAME} Dermatology</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors">
            Home
          </Link>
          <Link href="/book" className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors">
            Book Appointment
          </Link>
          <SignedIn>
            <Link href="/appointments" className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors">
              My Appointments
            </Link>
          </SignedIn>
          <div className="ml-2">
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </nav>

        {/* Mobile Toggle */}
        <button
          className="md:hidden bg-transparent border-none text-gray-800 cursor-pointer p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden absolute top-[70px] left-0 right-0 bg-white border-b border-gray-200 shadow-md flex flex-col px-6 py-4 gap-4 z-50">
          <Link href="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors">
            Home
          </Link>
          <Link href="/book" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors">
            Book Appointment
          </Link>
          <SignedIn>
            <Link href="/appointments" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors">
              My Appointments
            </Link>
          </SignedIn>
          <div>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      )}
    </header>
  );
}