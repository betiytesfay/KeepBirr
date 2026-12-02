"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  Car,
  Film,
  HeartPulse,
  Home,
  ReceiptText,
  ShoppingBag,
  Utensils,
  Wifi,
} from "lucide-react";

const CATEGORY_ICON_MAP = {
  "Food & Dining": Utensils,
  "Food & Groceries": Utensils,
  "Rent & Housing": Home,
  "Housing & Rent": Home,
  "Transport & Fuel": Car,
  "Utilities & Wifi": Wifi,
  Entertainment: Film,
  Healthcare: HeartPulse,
  Shopping: ShoppingBag,
};

function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toSentenceCase(text) {
  if (!text) return "";
  const trimmed = String(text).trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function RecentExpenseList({ transactions: propTransactions }) {
  const transactions = Array.isArray(propTransactions) ? propTransactions : [];

  return (
    <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-2xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-serif">
            Recent Transactions
          </h2>
        </div>
        <Link
          href="/dashboard/expense"
          className="text-xs font-bold text-onyx hover:underline"
        >
          View All
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="py-10 text-center text-gray-400">
          <ReceiptText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm font-semibold text-gray-600">No recent transactions</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Your recorded expenses and repayments will appear here.
          </p>
        </div>
      ) : (
        /* Transaction List */
        <div className="divide-y divide-gray-100">
          {transactions.map((item) => {
            const isExpense = item.amount < 0;
            const CategoryIcon = CATEGORY_ICON_MAP[item.category];
            const Icon =
              item.icon || CategoryIcon || (isExpense ? ReceiptText : ArrowDownLeft);

            return (
              <Link
                key={item.id}
                href="/dashboard/expense"
                className="py-3.5 flex items-center justify-between hover:bg-gray-50/80 px-2 rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isExpense
                        ? "bg-spring/25 text-emerald-800 border border-spring/40"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight group-hover:text-onyx">
                      {toSentenceCase(item.name)}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] font-medium text-gray-400">
                        {formatDisplayDate(item.date)}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-sm font-bold font-serif ${
                      isExpense ? "text-gray-900" : "text-emerald-600"
                    }`}
                  >
                    {isExpense ? "-" : "+"}
                    {Math.abs(Number(item.amount || 0)).toLocaleString()} ETB
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RecentExpenseList;
