"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Headphones,
  LayoutGrid,
  PanelLeft,
  Plus,
  ReceiptText,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import useStore from "../../../store/useStore.js";

function SideNav({ onClose, onToggleCollapse }) {
  const pathname = usePathname();
  const openAddExpense = useStore((state) => state.openAddExpense);

  const menuList = [
    {
      id: 1,
      name: "Dashboard",
      icon: LayoutGrid,
      path: "/dashboard",
    },
    {
      id: 2,
      name: "Budget",
      icon: Wallet,
      path: "/dashboard/budget",
    },
    {
      id: 3,
      name: "Expenses",
      icon: ReceiptText,
      path: "/dashboard/expense",
    },
    {
      id: 4,
      name: "Money lent",
      icon: ArrowDownLeft,
      path: "/dashboard/receivables",
    },
    {
      id: 5,
      name: "Money I owe",
      icon: ArrowUpRight,
      path: "/dashboard/debt",
    },
  ];

  return (
    <div className="h-full flex flex-col justify-between p-5 bg-white border-r border-gray-200 shadow-2xs">
      <div>
        {/* Brand Logo & Close button on mobile */}
        <div className="flex items-center justify-between mb-8 px-2">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl overflow-hidden shadow-xs border border-emerald-400/20 bg-[#3fe0a5] flex items-center justify-center transition-transform group-hover:scale-105 duration-200">
              <Image
                src="/final-logo-icon.png"
                alt="Birres"
                width={36}
                height={36}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <span className="text-2xl font-black tracking-tight text-gray-950 lowercase group-hover:text-onyx transition-colors">
              birres<span className="text-emerald-500">.</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Hide sidebar"
                aria-label="Hide sidebar"
                className="hidden md:inline-flex p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            openAddExpense();
            if (onClose) onClose();
          }}
          className="w-full mb-6 flex items-center justify-between px-4 py-2.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-sm font-semibold shadow-xs transition-all cursor-pointer"
        >
          <span>Record Expense</span>
          <Plus className="w-4 h-4 text-spring" />
        </button>

        {/* Menu Navigation Items */}
        <nav className="space-y-1.5">
          <p className="px-4 text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Workspace
          </p>
          {menuList.map((menu) => {
            const isActive = pathname === menu.path;
            const Icon = menu.icon;
            return (
              <Link
                key={menu.id}
                href={menu.path}
                onClick={onClose}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-50/90 text-emerald-700 font-semibold"
                    : "text-gray-600 font-medium hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? "text-emerald-700" : "text-gray-500"
                  }`}
                />
                <span>{menu.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-gray-100 space-y-1.5">
        <p className="px-4 text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
          Settings
        </p>
        <Link
          href="/dashboard/budget"
          onClick={onClose}
          className="flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all duration-200"
        >
          <Settings className="w-[18px] h-[18px] shrink-0 text-gray-500" />
          <span>Settings</span>
        </Link>
        <Link
          href="/#how-it-works"
          onClick={onClose}
          className="flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all duration-200"
        >
          <Headphones className="w-[18px] h-[18px] shrink-0 text-gray-500" />
          <span>Help &amp; Support</span>
        </Link>
      </div>
    </div>
  );
}

export default SideNav;