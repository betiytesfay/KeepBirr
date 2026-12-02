"use client";

import React, { useState, useMemo } from "react";
import {
  ArrowDownLeft,
  ArrowUpDown,
  Calendar,
  Car,
  CheckCircle2,
  Film,
  GraduationCap,
  HeartPulse,
  Home,
  Loader2,
  Plus,
  ReceiptText,
  Search,
  ShoppingBag,
  Trash2,
  Utensils,
  Wifi,
  X,
} from "lucide-react";
import useStore from "../../../store/useStore.js";
import { useExpenses } from "../../../hooks/useExpenses.js";
import api from "../../../lib/api.js";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// Real imported Lucide Icons mapping for categories (No text emojis!)
export const CATEGORY_ICON_MAP = {
  "Food & Groceries": Utensils,
  "Food & Dining": Utensils,
  "Housing & Rent": Home,
  "Rent & Housing": Home,
  "Transport & Fuel": Car,
  "Utilities & Wifi": Wifi,
  "Entertainment": Film,
  "Healthcare": HeartPulse,
  "Shopping": ShoppingBag,
  "Education": GraduationCap,
  "Other": ReceiptText,
};

const CATEGORIES = [
  "All",
  "Food & Groceries",
  "Housing & Rent",
  "Transport & Fuel",
  "Utilities & Wifi",
  "Entertainment",
  "Healthcare",
  "Shopping",
];

export default function ExpensePage() {
  const openAddExpense = useStore((state) => state.openAddExpense);
  const searchQuery = useStore((state) => state.searchQuery);
  const setSearchQuery = useStore((state) => state.setSearchQuery);
  const showToast = useStore((state) => state.showToast);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date-desc");
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [editForm, setEditForm] = useState({
    description: "",
    category: "Food & Groceries",
    amount: "",
    date: "",
  });

  const { data: serverExpenses, isLoading } = useExpenses();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      return await api.patch(`/expenses/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["currentBudget"] });
      showToast("Expense updated successfully", "success");
      setSelectedExpense(null);
    },
    onError: (err) => {
      showToast(err.message || "Failed to update expense", "error");
    },
  });

  const handleOpenExpense = (item) => {
    const isoDate = item.date
      ? new Date(item.date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0];
    setEditForm({
      description: item.description || "",
      category: item.category || "Food & Groceries",
      amount: String(item.amount || ""),
      date: isoDate,
    });
    setSelectedExpense(item);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!selectedExpense) return;
    const numericAmount = parseFloat(editForm.amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      showToast("Please enter a valid positive amount", "error");
      return;
    }
    updateMutation.mutate({
      id: selectedExpense.id,
      payload: {
        description: editForm.description.trim(),
        category: editForm.category,
        amount: numericAmount,
        date: editForm.date,
      },
    });
  };

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await api.delete(`/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["currentBudget"] });
      showToast("Expense deleted successfully", "info");
    },
    onError: (err) => {
      showToast(err.message || "Failed to delete expense", "error");
    },
  });

  // Real user expenses only - zero fake fallbacks
  const allExpenses = useMemo(() => {
    return Array.isArray(serverExpenses) ? serverExpenses : [];
  }, [serverExpenses]);

  // Filter & Search
  const filteredExpenses = useMemo(() => {
    return allExpenses
      .filter((item) => {
        const matchesCategory =
          selectedCategory === "All" || item.category === selectedCategory;
        const matchesSearch =
          !searchQuery ||
          (item.description &&
            item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.category &&
            item.category.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "amount-desc") {
          return Number(b.amount || 0) - Number(a.amount || 0);
        }
        if (sortBy === "amount-asc") {
          return Number(a.amount || 0) - Number(b.amount || 0);
        }
        // date-desc
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();
        return dateB - dateA;
      });
  }, [allExpenses, selectedCategory, searchQuery, sortBy]);

  const totalSpent = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  return (
    <div className="space-y-6 sm:space-y-8 w-full max-w-full min-w-0">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 w-full min-w-0">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 font-serif tracking-tight">
            Expenses
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track and categorize your daily spending records.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
          <div className="px-4 py-2 rounded-xl bg-white border border-gray-200 shadow-2xs flex items-baseline gap-1.5">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Total
            </span>
            <span className="text-base font-bold text-gray-900 font-serif">
              {totalSpent.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-gray-500">ETB</span>
          </div>

          <button
            onClick={openAddExpense}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-spring" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-4 w-full max-w-full min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full min-w-0">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by description or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-onyx focus:bg-white transition-all"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 shrink-0 self-end sm:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:outline-hidden focus:border-onyx"
            >
              <option value="date-desc">Newest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full max-w-full">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICON_MAP[cat] || ReceiptText;
            const isSelected = selectedCategory === cat;

            const totalSpent = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? "bg-onyx text-white shadow-2xs"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat !== "All" && (
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isSelected ? "text-spring" : "text-emerald-600"
                    }`}
                  />
                )}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="rounded-2xl bg-white border border-gray-200 shadow-2xs overflow-hidden w-full max-w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">Transaction</th>
                <th className="py-3.5 px-4 sm:px-6">Category</th>
                <th className="py-3.5 px-4 sm:px-6">Date</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Amount</th>
                <th className="py-3.5 px-4 sm:px-6 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 px-4">
                    <ReceiptText className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p className="font-bold text-gray-700 text-sm">No expenses found</p>
                    <p className="text-xs text-gray-400 mt-0.5 mb-3">Record your daily expenses to monitor your cash flow.</p>
                    <button
                      onClick={openAddExpense}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-spring" />
                      <span>Record Expense</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item) => {
                  const Icon = CATEGORY_ICON_MAP[item.category] || ReceiptText;
                  const dateStr = item.date
                    ? new Date(item.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Recent";

                  const totalSpent = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  return (
                    <tr
                      key={item.id}
                      onClick={() => handleOpenExpense(item)}
                      className="hover:bg-gray-50/80 transition-colors group cursor-pointer"
                    >
                      {/* Name */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-9 h-9 rounded-xl bg-gray-100 text-emerald-600 flex items-center justify-center transition-colors shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 leading-tight truncate max-w-[180px] sm:max-w-xs">
                              {item.description || item.category}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              ID: #{item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-4 px-4 sm:px-6">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 whitespace-nowrap">
                          <Icon className="w-3 h-3 text-gray-500" />
                          <span>{item.category}</span>
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 sm:px-6 text-xs text-gray-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-4 sm:px-6 text-right font-serif font-bold text-gray-900 text-base whitespace-nowrap">
                        -{Number(item.amount || 0).toLocaleString()} ETB
                      </td>

                      {/* Action Delete */}
                      <td className="py-4 px-4 sm:px-6 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMutation.mutate(item.id);
                          }}
                          disabled={deleteMutation.isPending}
                          title="Delete Expense"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedExpense && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedExpense(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Expense #{selectedExpense.id}
                </h3>
                <p className="text-xs text-gray-500">View or update this expense</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExpense(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Expense description"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Amount (ETB)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editForm.amount}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, amount: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.date}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden bg-white"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    deleteMutation.mutate(selectedExpense.id);
                    setSelectedExpense(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                >
                  Delete
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedExpense(null)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="px-5 py-2.5 rounded-xl bg-spring text-onyx hover:bg-onyx hover:text-spring text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}