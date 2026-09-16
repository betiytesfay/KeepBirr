"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-2xs w-full max-w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs border border-emerald-400/20 bg-[#3fe0a5] flex items-center justify-center transition-transform group-hover:scale-105 duration-200">
            <Image
              src="/final-logo-icon.png"
              alt="Birres"
              width={40}
              height={40}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <span className="text-2xl sm:text-2xl font-black tracking-tight text-gray-950 lowercase group-hover:text-onyx transition-colors">
            birres<span className="text-emerald-500">.</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold text-gray-700">
          <Link href="/dashboard" className="hover:text-onyx transition-colors">
            Dashboard
          </Link>
          <Link href="/dashboard/budget" className="hover:text-onyx transition-colors">
            Budgets
          </Link>
          <Link href="/dashboard/expense" className="hover:text-onyx transition-colors">
            Expenses
          </Link>
          <Link href="/dashboard/debt" className="hover:text-onyx transition-colors">
            Debts & Loans
          </Link>
        </nav>

        {/* Action Buttons: Cleanly aligned on mobile & desktop */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            href="/login"
            className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-gray-700 hover:text-onyx hover:bg-gray-100 rounded-lg sm:rounded-xl transition-colors whitespace-nowrap"
          >
            Sign In
          </Link>
          <Link
            href="/login"
            className="px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl bg-spring text-onyx border border-spring shadow-2xs hover:bg-onyx hover:text-spring hover:border-onyx transition-all duration-200 whitespace-nowrap text-center"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;