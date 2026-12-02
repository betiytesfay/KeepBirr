"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Calendar,
  LogOut,
  Menu,
  PanelLeft,
  PiggyBank,
  Plus,
  RefreshCw,
  Search,
  Settings,
} from "lucide-react";
import useStore from "../../../store/useStore.js";
import { useDashboardData } from "../../../hooks/useDashboard.js";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

const ROUTE_TITLES = {
  "/dashboard": { section: "Dashboard", title: "Dashboard Overview" },
  "/dashboard/budget": { section: "Budget", title: "Monthly Budget" },
  "/dashboard/expense": { section: "Expenses", title: "Expense History" },
  "/dashboard/receivables": { section: "Money lent", title: "Money Lent & Receivables" },
  "/dashboard/debt": { section: "Money I owe", title: "Debts & Repayments" },
};

function DashboardHeader({
  onToggleMobileNav,
  isSidebarCollapsed = false,
  onToggleDesktopSidebar,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const routeInfo = ROUTE_TITLES[pathname] || {
    section: "Dashboard",
    title: "Dashboard Overview",
  };
  const queryClient = useQueryClient();
  const openAddExpense = useStore((state) => state.openAddExpense);
  const searchQuery = useStore((state) => state.searchQuery);
  const setSearchQuery = useStore((state) => state.setSearchQuery);
  const selectedMonth = useStore((state) => state.selectedMonth);
  const selectedYear = useStore((state) => state.selectedYear);
  const storeUser = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);
  const logout = useStore((state) => state.logout);
  const showToast = useStore((state) => state.showToast);

  const [openPopover, setOpenPopover] = useState(null);
  const rightControlsRef = useRef(null);

  const { data: dashboardData } = useDashboardData(selectedMonth, selectedYear);

  useEffect(() => {
    if (!storeUser && typeof window !== "undefined") {
      const savedUser = localStorage.getItem("keepbirr_user");
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {}
      }
    }
  }, [storeUser, setUser]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (rightControlsRef.current && !rightControlsRef.current.contains(e.target)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = storeUser?.name ? storeUser.name.split(" ")[0] : "User";

  const notifications = React.useMemo(() => {
    const items = [];
    const kpi = dashboardData?.kpi;
    const activeDebts = Array.isArray(dashboardData?.activeDebts) ? dashboardData.activeDebts : [];

    if (kpi && kpi.budgetTotal > 0 && kpi.percentSpent >= 80) {
      items.push({
        id: "budget-alert",
        title: kpi.percentSpent >= 100 ? "Monthly budget exceeded" : "Approaching budget limit",
        subtitle: `${kpi.percentSpent}% of ${Number(kpi.budgetTotal).toLocaleString()} ETB used`,
        href: "/dashboard/budget",
        urgent: kpi.percentSpent >= 100,
      });
    } else if (kpi && kpi.budgetTotal === 0) {
      items.push({
        id: "budget-tip",
        title: "No monthly budget set",
        subtitle: "Set a target in ETB to track spending",
        href: "/dashboard/budget",
        urgent: false,
      });
    }

    activeDebts.forEach((debt) => {
      items.push({
        id: `debt-${debt.id}`,
        title: `${debt.contact} • ${Number(debt.amount || 0).toLocaleString()} ETB`,
        subtitle: `${debt.type === "receivable" ? "Owed to you" : "You owe"} • ${debt.dueDate || "No due date"}`,
        href: debt.type === "receivable" ? "/dashboard/receivables" : "/dashboard/debt",
        urgent: debt.status === "Due Soon",
      });
    });

    return items;
  }, [dashboardData]);

  const hasUrgent = notifications.some((n) => n.urgent);

  const handleLogout = () => {
    setOpenPopover(null);
    logout();
    router.push("/login");
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries();
    showToast("Dashboard data refreshed", "success");
    setOpenPopover(null);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3 transition-all duration-200 ${
        isSidebarCollapsed ? "md:left-0" : "md:left-64"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {onToggleMobileNav && (
          <button
            onClick={onToggleMobileNav}
            className="md:hidden p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0 cursor-pointer"
            aria-label="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {isSidebarCollapsed && onToggleDesktopSidebar && (
          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            title="Show sidebar"
            aria-label="Show sidebar"
            className="hidden md:inline-flex p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}

        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 leading-tight truncate">
            {routeInfo.title}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative" ref={rightControlsRef}>
        <div className="relative hidden sm:block w-52 md:w-64 lg:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses, budgets, debts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50/80 border border-gray-200 rounded-xl focus:outline-hidden focus:border-gray-300 focus:bg-white transition-all"
          />
        </div>

        <button
          type="button"
          onClick={openAddExpense}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-spring text-onyx font-bold text-xs border border-spring shadow-2xs hover:bg-onyx hover:text-spring hover:border-onyx transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden xs:inline">Add Expense</span>
          <span className="xs:hidden">Add</span>
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) => (prev === "notifications" ? null : "notifications"))
            }
            title="Notifications"
            className={`relative p-2 rounded-full transition-colors cursor-pointer ${
              openPopover === "notifications"
                ? "bg-gray-100 text-gray-900"
                : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            }`}
            aria-label="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {notifications.length > 0 && (
              <span
                className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                  hasUrgent ? "bg-rose-500" : "bg-spring"
                }`}
              />
            )}
          </button>

          {openPopover === "notifications" && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Notifications</span>
                <span className="text-[11px] font-semibold text-gray-400">
                  {notifications.length} active
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-gray-400">
                    You&apos;re all caught up!
                  </div>
                ) : (
                  notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpenPopover(null)}
                      className="flex items-start gap-2.5 px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <span
                        className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                          item.urgent ? "bg-rose-500" : "bg-emerald-500"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) => (prev === "settings" ? null : "settings"))
            }
            title="Quick Settings"
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              openPopover === "settings"
                ? "bg-gray-100 text-gray-900"
                : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            }`}
            aria-label="Settings"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>

          {openPopover === "settings" && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-gray-200 shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900">Quick Actions</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  openAddExpense();
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>Record Expense</span>
              </button>
              <Link
                href="/dashboard/budget"
                onClick={() => setOpenPopover(null)}
                className="w-full px-4 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
              >
                <PiggyBank className="w-3.5 h-3.5 text-gray-500" />
                <span>Monthly Budget</span>
              </Link>
              <Link
                href="/dashboard/debt"
                onClick={() => setOpenPopover(null)}
                className="w-full px-4 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
              >
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                <span>Debts & Due Dates</span>
              </Link>
              <button
                type="button"
                onClick={handleRefresh}
                className="w-full px-4 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 cursor-pointer border-t border-gray-100 mt-1 pt-2"
              >
                <RefreshCw className="w-3.5 h-3.5 text-gray-500" />
                <span>Refresh All Data</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPopover((prev) => (prev === "profile" ? null : "profile"))
            }
            title={storeUser?.name || "Account"}
            className="w-8 h-8 rounded-full bg-spring/25 border border-spring/60 flex items-center justify-center text-onyx font-bold text-xs shrink-0 cursor-pointer hover:ring-2 hover:ring-spring/40 transition-all"
          >
            {displayName.charAt(0).toUpperCase()}
          </button>

          {openPopover === "profile" && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-gray-200 shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {storeUser?.name || displayName}
                </p>
                {storeUser?.phoneNumber && (
                  <p className="text-[11px] text-gray-500 truncate">
                    {storeUser.phoneNumber}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;