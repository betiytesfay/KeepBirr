"use client";

import React, { useState } from "react";
import { BarChart3, Plus, ReceiptText } from "lucide-react";

const CATEGORY_COLORS = [
  "bg-onyx",
  "bg-spring",
  "bg-amber-400",
  "bg-sky-400",
  "bg-indigo-400",
  "bg-rose-400",
  "bg-emerald-500",
];

function DashboardChart({
  dailyBars: propDailyBars,
  weeklyBars: propWeeklyBars,
  monthlyBars: propMonthlyBars,
  categoryBreakdown: propCategories,
  remainingBudget,
  onAddExpense,
}) {
  const [timeframe, setTimeframe] = useState("daily"); // "daily" | "weekly" | "monthly"
  const [hoveredItem, setHoveredItem] = useState(null);

  const rawDailyBars = Array.isArray(propDailyBars) ? propDailyBars : [];
  // 7 days is enough for daily view
  const dailyBars = rawDailyBars.slice(-7);
  const weeklyBars = Array.isArray(propWeeklyBars) ? propWeeklyBars : [];
  const monthlyBars = Array.isArray(propMonthlyBars) ? propMonthlyBars : [];
  const categories = Array.isArray(propCategories) ? propCategories : [];

  const activeBars =
    timeframe === "daily"
      ? dailyBars
      : timeframe === "weekly"
      ? weeklyBars
      : monthlyBars;

  const hasChartData = activeBars.some(
    (b) => Number(b.spent || 0) > 0 || Number(b.budget || 0) > 0
  );

  const maxVal = Math.max(
    100,
    ...activeBars.map((b) => Math.max(Number(b.budget || 0), Number(b.spent || 0)))
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <div className="lg:col-span-3 p-6 rounded-2xl bg-white border border-gray-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <h2 className="text-xl font-bold text-gray-900 font-serif">
              Cashflow & Spending Trend
            </h2>

            {/* View switcher: Daily (default), Weekly, Monthly */}
            <div className="inline-flex items-center p-1 bg-gray-100 rounded-xl border border-gray-200/80">
              <button
                type="button"
                onClick={() => {
                  setTimeframe("daily");
                  setHoveredItem(null);
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  timeframe === "daily"
                    ? "bg-onyx text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimeframe("weekly");
                  setHoveredItem(null);
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  timeframe === "weekly"
                    ? "bg-onyx text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimeframe("monthly");
                  setHoveredItem(null);
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  timeframe === "monthly"
                    ? "bg-onyx text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-gray-200" />
              <span className="text-gray-500">Budget Limit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-spring border border-emerald-500" />
              <span className="text-gray-800">Actual Spent</span>
            </div>
          </div>
        </div>

        {/* Hover / Status label */}
        {hoveredItem && (
          <div className="text-xs font-semibold text-gray-700 mb-2 px-1">
            <span>{hoveredItem.fullLabel || hoveredItem.label}: </span>
            <span className="text-onyx font-bold">{Number(hoveredItem.spent || 0).toLocaleString()} ETB spent</span>
            {hoveredItem.budget > 0 && (
              <span className="text-gray-500 ml-2">/ {Number(hoveredItem.budget).toLocaleString()} ETB target</span>
            )}
          </div>
        )}

        {activeBars.length === 0 || !hasChartData ? (
          <div className="h-64 flex flex-col items-center justify-center text-center text-gray-400 border-b border-gray-100">
            <BarChart3 className="w-10 h-10 text-gray-300 mb-2" />
            <p className="text-sm font-semibold text-gray-600">
              {timeframe === "daily"
                ? "No daily expenses recorded in the last 7 days"
                : timeframe === "weekly"
                ? "No weekly expenses recorded yet"
                : "No monthly trends recorded yet"}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Record daily expenses and set budgets to see comparisons here.
            </p>
          </div>
        ) : (
          <div className="h-64 flex items-end justify-between gap-1 sm:gap-4 pt-6 pb-2 px-2 border-b border-gray-100 overflow-x-auto scrollbar-none">
            {activeBars.map((item, idx) => {
              const bVal = Number(item.budget || 0);
              const sVal = Number(item.spent || 0);
              const budgetHeight = Math.min(100, Math.round((bVal / maxVal) * 100));
              const spentHeight = Math.min(100, Math.round((sVal / maxVal) * 100));

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className="flex-1 min-w-[16px] sm:min-w-[20px] flex flex-col items-center h-full justify-end group cursor-pointer"
                >
                  <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full relative">
                    {/* Budget Column */}
                    {bVal > 0 && (
                      <div
                        style={{ height: `${Math.max(4, budgetHeight)}%` }}
                        className="w-2.5 sm:w-5 bg-gray-100 group-hover:bg-gray-200 rounded-t-md transition-all duration-300 relative"
                        title={`Budget: ${bVal.toLocaleString()} ETB`}
                      />
                    )}
                    {/* Spent Column */}
                    <div
                      style={{ height: `${sVal > 0 ? Math.max(4, spentHeight) : 3}%` }}
                      className={`w-2.5 sm:w-5 rounded-t-md transition-all duration-300 relative ${
                        sVal > 0
                          ? "bg-spring border border-emerald-500 shadow-xs"
                          : "bg-gray-100"
                      }`}
                      title={`Spent: ${sVal.toLocaleString()} ETB`}
                    />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-gray-400 mt-2 truncate">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="lg:col-span-1 p-6 rounded-2xl bg-white border border-gray-200 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900 font-serif">
              Category Breakdown
            </h2>
          </div>

          {categories.length === 0 ? (
            <div className="py-10 text-center text-gray-400">
              <ReceiptText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm font-semibold text-gray-600">No category data yet</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Record expenses with categories to see your spending distribution.
              </p>
              {onAddExpense && (
                <button
                  type="button"
                  onClick={onAddExpense}
                  className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-spring" />
                  <span>Record Expense</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {categories.slice(0, 5).map((cat, idx) => {
                const colorClass = cat.color || CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                const pct = cat.percent || 0;

                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
                        <span className="text-gray-700">{cat.name}</span>
                      </div>
                      <span className="text-gray-900 font-serif">
                        {Number(cat.amount || 0).toLocaleString()} ETB ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colorClass}`}
                        style={{ width: `${Math.min(100, Math.max(3, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardChart;
