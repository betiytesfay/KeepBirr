"use client";

import React from "react";
import Link from "next/link";
import { ArrowDownLeft, CreditCard, PiggyBank, ReceiptText } from "lucide-react";

function CardInfo({
  budgetTotal = 0,
  expenseTotal = 0,
  receivablesTotal = 0,
  debtTotal = 0,
}) {
  const bTotal = Number(budgetTotal || 0);
  const eTotal = Number(expenseTotal || 0);
  const rTotal = Number(receivablesTotal || 0);
  const dTotal = Number(debtTotal || 0);

  const percentSpent = bTotal > 0 ? Math.round((eTotal / bTotal) * 100) : 0;

  const cardData = [
    {
      title: "Total Budget",
      amount: bTotal.toLocaleString(),
      unit: "ETB",
      icon: PiggyBank,
      accentBg: "bg-spring/25",
      accentText: "text-onyx",
      progress: bTotal > 0 ? percentSpent : null,
      progressBarColor: percentSpent > 100 ? "bg-rose-500" : "bg-spring",
      href: "/dashboard/budget",
      ctaLabel: bTotal > 0 ? "Adjust budget" : "Set a monthly budget",
    },
    {
      title: "Total Spent",
      amount: eTotal.toLocaleString(),
      unit: "ETB",
      icon: ReceiptText,
      accentBg: "bg-rose-50",
      accentText: "text-rose-600",
      progress: null,
      href: "/dashboard/expense",
      ctaLabel: "View expenses",
    },
    {
      title: "Money Owed to You",
      amount: rTotal.toLocaleString(),
      unit: "ETB",
      icon: ArrowDownLeft,
      accentBg: "bg-emerald-50",
      accentText: "text-emerald-700",
      progress: null,
      href: "/dashboard/receivables",
      ctaLabel: "View receivables",
    },
    {
      title: "Money You Owe",
      amount: dTotal.toLocaleString(),
      unit: "ETB",
      icon: CreditCard,
      accentBg: "bg-amber-50",
      accentText: "text-amber-700",
      progress: null,
      href: "/dashboard/debt",
      ctaLabel: "Manage debts",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cardData.map((card, idx) => {
        const Icon = card.icon;
        return (
          <Link
            key={idx}
            href={card.href}
            className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs hover:shadow-md hover:border-gray-300 transition-all duration-200 flex items-center gap-4 group"
          >
            <div className={`w-12 h-12 rounded-full ${card.accentBg} flex items-center justify-center ${card.accentText} shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-bold text-gray-900 font-serif truncate">
                  {card.amount}
                </span>
                <span className="text-[11px] font-bold text-gray-500 shrink-0">{card.unit}</span>
              </div>
              <p className="text-xs font-medium text-gray-500 truncate mt-0.5 group-hover:text-onyx transition-colors">
                {card.title}
              </p>
              {card.progress !== null && (
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mt-2">
                  <div
                    className={`${card.progressBarColor} h-1.5 rounded-full transition-all duration-500`}
                    style={{ width: `${Math.min(card.progress, 100)}%` }}
                  />
                </div>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default CardInfo;
