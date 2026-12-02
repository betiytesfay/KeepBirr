"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  Download,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import CardInfo from "./_component/CardInfo.jsx";
import DashboardChart from "./_component/DashboardChart.jsx";
import RecentExpenseList from "./_component/RecentExpenseList.jsx";
import DebtSummaryCard from "./_component/DebtSummaryCard.jsx";
import AddExpenseDialog from "../../components/AddExpenseDialog.jsx";
import { useDashboardData } from "../../hooks/useDashboard.js";
import useStore from "../../store/useStore.js";

export default function DashboardPage() {
  /**
   * ==========================================================================
   * 1. ZUSTAND CLIENT STATE: Modals, Filters, and Toast Notifications
   * ==========================================================================
   */
  const openAddExpense = useStore((state) => state.openAddExpense);
  const selectedMonth = useStore((state) => state.selectedMonth);
  const selectedYear = useStore((state) => state.selectedYear);
  const setSelectedMonthYear = useStore((state) => state.setSelectedMonthYear);
  const toast = useStore((state) => state.toast);
  const clearToast = useStore((state) => state.clearToast);
  const user = useStore((state) => state.user);

  const monthOptions = React.useMemo(() => {
    const opts = [];
    const now = new Date();
    for (let i = -3; i <= 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      opts.push({
        month: d.getMonth() + 1,
        year: d.getFullYear(),
        label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      });
    }
    return opts;
  }, []);

  /**
   * ==========================================================================
   * 2. TANSTACK REACT QUERY: Server State Caching & Background Refetch
   * ==========================================================================
   */
  const { data, isLoading, isFetching, refetch } = useDashboardData(
    selectedMonth,
    selectedYear
  );

  const kpi = data?.kpi || {
    budgetTotal: 0,
    expenseTotal: 0,
    receivablesTotal: 0,
    debtTotal: 0,
    percentSpent: 0,
  };

  return (
    <div className="space-y-4 w-full max-w-full min-w-0 relative">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 font-serif tracking-tight">
          {user?.name ? `Good to see you, ${user.name.split(" ")[0]}.` : "Good to see you."}
        </h1>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <select
              aria-label="Select dashboard month"
              value={`${selectedYear}-${selectedMonth}`}
              onChange={(e) => {
                const [y, m] = e.target.value.split("-").map(Number);
                setSelectedMonthYear(m, y);
              }}
              className="bg-transparent text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer"
            >
              {monthOptions.map((opt) => (
                <option key={`${opt.year}-${opt.month}`} value={`${opt.year}-${opt.month}`}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => refetch()}
            title="Refresh Data via React Query"
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-onyx hover:bg-gray-50 text-xs shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-emerald-600" : ""}`} />
          </button>

          <button
            type="button"
            onClick={openAddExpense}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-spring text-onyx font-bold text-xs shadow-xs hover:bg-onyx hover:text-spring transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <section aria-label="Key Performance Indicators">
        <CardInfo
          budgetTotal={kpi.budgetTotal}
          expenseTotal={kpi.expenseTotal}
          receivablesTotal={kpi.receivablesTotal}
          debtTotal={kpi.debtTotal}
        />
      </section>

      {/* Visual Analytics & Breakdown */}
      <section aria-label="Cashflow Trends and Breakdown">
        <DashboardChart
          dailyBars={data?.dailyBars}
          weeklyBars={data?.weeklyBars}
          monthlyBars={data?.monthlyBars}
          categoryBreakdown={data?.categoryBreakdown}
          onAddExpense={openAddExpense}
        />
      </section>

      <section aria-label="Recent Transactions and Debts" className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <RecentExpenseList transactions={data?.recentTransactions} />
        </div>
        <div className="lg:col-span-1">
          <DebtSummaryCard debts={data?.activeDebts} />
        </div>
      </section>

      {/* Add Expense Modal: Managed globally by Zustand & validated by Zod */}
      <AddExpenseDialog />

      {/* Zustand Global Toast Alert */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl border border-spring/60 bg-onyx text-white text-xs font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <span className="w-2 h-2 rounded-full bg-spring shrink-0 animate-pulse" />
          <span>{toast.message}</span>
          <button
            onClick={clearToast}
            className="text-gray-400 hover:text-white ml-2 p-0.5 hover:bg-gray-800 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}