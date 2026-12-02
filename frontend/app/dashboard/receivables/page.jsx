"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Phone,
  Plus,
  Search,
  User,
  UserCheck,
  Wallet,
  X,
  HandCoins,
  Loader2,
} from "lucide-react";
import useStore from "../../../store/useStore.js";
import { debtSchema } from "../../../lib/validations.js";
import api from "../../../lib/api.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function ReceivablesPage() {
  const showToast = useStore((state) => state.showToast);
  const queryClient = useQueryClient();

  // Fetch live debts (isOwedToYou: true)
  const { data: serverReceivables, isLoading } = useQuery({
    queryKey: ["debts", "receivable"],
    queryFn: async () => {
      try {
        const res = await api.get("/debts?type=receivable");
        return res?.data || res || [];
      } catch (err) {
        console.warn("Could not fetch receivables:", err.message);
        return [];
      }
    },
  });

  const receivables = Array.isArray(serverReceivables) ? serverReceivables : [];

  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [repayAmount, setRepayAmount] = useState("");

  // Form state
  const [newContactName, setNewContactName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newNote, setNewNote] = useState("");
  const [formErrors, setFormErrors] = useState({});

  const filtered = receivables.filter((item) => {
    const nameMatch = (item.contactName || "").toLowerCase().includes(searchTerm.toLowerCase());
    const phoneMatch = (item.contactPhone || "").includes(searchTerm);
    return nameMatch || phoneMatch;
  });

  const totalOutstanding = receivables
    .filter((item) => parseFloat(item.remainingAmount || 0) > 0)
    .reduce((sum, item) => sum + parseFloat(item.remainingAmount || 0), 0);

  const pendingCount = receivables.filter(
    (item) => parseFloat(item.remainingAmount || 0) > 0
  ).length;

  const totalPaidBack = receivables.reduce((sum, item) => {
    const orig = parseFloat(item.originalAmount || 0);
    const rem = parseFloat(item.remainingAmount || 0);
    return sum + Math.max(0, orig - rem);
  }, 0);

  const handleOpenAdd = () => {
    setNewContactName("");
    setNewPhone("");
    setNewAmount("");
    setNewDueDate("");
    setNewNote("");
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (payload) => {
      return await api.post("/debts", payload);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["debts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      showToast(
        `Recorded ${Number(variables.originalAmount).toLocaleString()} ETB lent to ${variables.contactName}`,
        "success"
      );
      setIsAddModalOpen(false);
    },
    onError: (err) => {
      showToast(err.message || "Failed to record loan", "error");
    },
  });

  const handleCreateReceivable = (e) => {
    e.preventDefault();

    const result = debtSchema.safeParse({
      contactName: newContactName,
      contactPhone: newPhone || undefined,
      originalAmount: newAmount,
      isOwedToYou: true,
      dueDate: newDueDate || undefined,
      description: newNote || undefined,
    });

    if (!result.success) {
      setFormErrors(result.error.flatten().fieldErrors);
      return;
    }

    setFormErrors({});
    createMutation.mutate({
      contactName: result.data.contactName,
      contactPhone: result.data.contactPhone,
      originalAmount: result.data.originalAmount,
      isOwedToYou: true,
      dueDate: result.data.dueDate,
      description: result.data.description,
    });
  };

  const handleOpenSettle = (item) => {
    setSelectedItem(item);
    setRepayAmount(String(item.remainingAmount));
    setIsSettleModalOpen(true);
  };

  // Payment mutation
  const paymentMutation = useMutation({
    mutationFn: async ({ debtId, amount }) => {
      return await api.post(`/debts/${debtId}/payments`, { amount });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["debts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      showToast(
        `Recorded repayment of ${Number(variables.amount).toLocaleString()} ETB!`,
        "success"
      );
      setIsSettleModalOpen(false);
    },
    onError: (err) => {
      showToast(err.message || "Failed to record repayment", "error");
    },
  });

  const handleConfirmRepayment = (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    const amount = parseFloat(repayAmount);
    if (isNaN(amount) || amount <= 0) return;

    paymentMutation.mutate({
      debtId: selectedItem.id,
      amount,
    });
  };

  return (
    <div className="space-y-6 sm:space-y-8 w-full max-w-full min-w-0">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 font-serif tracking-tight">
            Money Lent
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Keep track of money you have lent to friends, family, or colleagues.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-spring" />
          <span>Record Money Lent</span>
        </button>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Owed to You
            </p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-3xl font-bold text-gray-900 font-serif">
              {totalOutstanding.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-gray-500">ETB</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              People Who Owe You
            </p>
            <div className="w-8 h-8 rounded-lg bg-spring/20 text-onyx flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-3xl font-bold text-gray-900 font-serif">
              {pendingCount}
            </span>
            <span className="text-xs font-bold text-gray-500">
              {pendingCount === 1 ? "Person" : "People"}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Paid Back to You
            </p>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-3xl font-bold text-emerald-700 font-serif">
              {totalPaidBack.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-gray-500">ETB</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-2xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-onyx focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Receivables List Table */}
      <div className="rounded-2xl bg-white border border-gray-200 shadow-2xs overflow-hidden w-full max-w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Person</th>
                <th className="py-3.5 px-6">Phone Number</th>
                <th className="py-3.5 px-6">Payback Date</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Amount Owed</th>
                <th className="py-3.5 px-6 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-gray-400">
                    <HandCoins className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p className="font-bold text-gray-700 text-sm">No money lent recorded</p>
                    <p className="text-xs text-gray-400 mt-0.5 mb-3">
                      Lend money to someone? Record it here to keep friendly track of repayments.
                    </p>
                    <button
                      onClick={handleOpenAdd}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-spring" />
                      <span>Record Money Lent</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const rem = parseFloat(item.remainingAmount || 0);
                  const isSettled = rem <= 0;
                  const dateStr = item.dueDate
                    ? new Date(item.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "No due date";

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setDetailItem(item)}
                      className="hover:bg-gray-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 leading-tight">
                              {item.contactName}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {item.description || "Peer loan"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-xs text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          <span className="font-medium text-gray-700">
                            {item.contactPhone || "—"}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-xs text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${
                            isSettled
                              ? "bg-gray-100 text-gray-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {isSettled ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{isSettled ? "Settled" : "Pending"}</span>
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right font-serif font-bold text-gray-900 text-base">
                        {rem.toLocaleString()} ETB
                      </td>

                      <td
                        className="py-4 px-6 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!isSettled ? (
                          <button
                            onClick={() => handleOpenSettle(item)}
                            className="px-3 py-1.5 rounded-lg bg-onyx text-white hover:bg-gray-800 text-xs font-semibold transition-all hover:scale-[1.02] cursor-pointer"
                          >
                            Record Payment
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400 font-medium">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Receivable Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <ArrowDownLeft className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-bold text-onyx font-serif">
                  Record Money Lent
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReceivable} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Person's Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dawit Kebede"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                />
                {formErrors.contactName && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.contactName[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 0911223344"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                />
                {formErrors.contactPhone && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.contactPhone[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Amount Lent (ETB) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 3500"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs font-bold text-gray-400">
                    ETB
                  </span>
                </div>
                {formErrors.originalAmount && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.originalAmount[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Expected Payback Date
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Description / Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shared grocery bill or laptop repair"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm focus:outline-hidden"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2.5 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Repayment Settlement Modal */}
      {isSettleModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-base font-bold text-onyx font-serif">
                Record Payment Received
              </h3>
              <button
                onClick={() => setIsSettleModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRepayment} className="p-6 space-y-4">
              <div>
                <p className="text-xs text-gray-500">
                  Person: <strong className="text-gray-900">{selectedItem.contactName}</strong>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Remaining Owed:{" "}
                  <strong className="text-onyx">
                    {parseFloat(selectedItem.remainingAmount || 0).toLocaleString()} ETB
                  </strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Amount Received (ETB)
                </label>
                <input
                  type="number"
                  step="any"
                  max={selectedItem.remainingAmount}
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-onyx text-sm font-semibold focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSettleModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentMutation.isPending}
                  className="px-5 py-2 rounded-xl bg-onyx text-white hover:bg-gray-800 text-xs font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  {paymentMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Payment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailItem && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailItem(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {detailItem.contactName}
                </h3>
                <p className="text-xs text-gray-500">Money Lent Details</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500">Phone</span>
                <span className="font-medium text-gray-900">{detailItem.contactPhone || "—"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500">Original Amount</span>
                <span className="font-bold font-serif text-gray-900">
                  {parseFloat(detailItem.originalAmount || 0).toLocaleString()} ETB
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500">Remaining Owed</span>
                <span className="font-bold font-serif text-emerald-700">
                  {parseFloat(detailItem.remainingAmount || 0).toLocaleString()} ETB
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500">Payback Date</span>
                <span className="font-medium text-gray-900">
                  {detailItem.dueDate
                    ? new Date(detailItem.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "No due date"}
                </span>
              </div>
              <div className="py-2">
                <span className="text-xs font-semibold text-gray-500 block mb-1">Notes</span>
                <p className="text-xs text-gray-700 bg-gray-50 rounded-xl p-3">
                  {detailItem.description || "Peer loan"}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2">
              {parseFloat(detailItem.remainingAmount || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailItem;
                    setDetailItem(null);
                    setSelectedItem(target);
                    setRepayAmount(String(target.remainingAmount || ""));
                    setIsSettleModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-spring text-onyx hover:bg-onyx hover:text-spring text-xs font-bold transition-colors cursor-pointer"
                >
                  Record Repayment
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}