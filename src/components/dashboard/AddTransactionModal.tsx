"use client";

import { useState, useEffect } from "react";
import {
  X,
  Banknote,
  Tag,
  FileText,
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  Loader2,
  CheckCircle2,
} from "lucide-react";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Render modal transaksi
export default function AddTransactionModal({
  isOpen,
  onClose,
  onSuccess,
}: AddTransactionModalProps) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [amountDisplay, setAmountDisplay] = useState("");
  const [notes, setNotes] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Ambil daftar kategori
  useEffect(() => {
    if (isOpen) {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => {
          if (data.categories) {
            setCategoriesList(data.categories);
          }
        })
        .catch((err) => console.error("Gagal load kategori:", err));
    }
  }, [isOpen]);

  const filteredCategories = categoriesList
    .filter((cat) => {
      if (type === "expense") return cat.type !== "income";
      return cat.type === "income";
    })
    .filter(
      (cat, index, self) =>
        index === self.findIndex((c) => c.name === cat.name)
    );

  // Set kategori otomatis
  useEffect(() => {
    if (filteredCategories.length > 0) {
      setCategoryId(filteredCategories[0].id);
    } else {
      setCategoryId("");
    }
  }, [type, categoriesList]);

  // Format ribuan otomatis
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawDigits = e.target.value.replace(/\D/g, "");
    if (!rawDigits) {
      setAmountDisplay("");
      return;
    }
    const formatted = Number(rawDigits).toLocaleString("id-ID");
    setAmountDisplay(formatted);
  };

  // Kirim data transaksi
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountDisplay.replace(/\./g, ""));
    if (!numericAmount || numericAmount <= 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          amount: numericAmount,
          notes,
          categoryId: categoryId || null,
        }),
      });

      if (res.ok) {
        setAmountDisplay("");
        setNotes("");
        onSuccess();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-100 space-y-5 animate-fade-up"
      >
        {/* Header Modal */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 leading-tight">
                Tambah Catatan Keuangan
              </h3>
              <p className="text-xs text-slate-500">
                Catat pemasukan atau pengeluaranmu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Tutup modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle Tipe Transaksi */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all ${
                type === "expense"
                  ? "bg-white text-rose-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <ArrowUpRight size={15} />
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all ${
                type === "income"
                  ? "bg-white text-emerald-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <ArrowDownRight size={15} />
              Pemasukan
            </button>
          </div>

          {/* Input Nominal */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              <Banknote size={14} className="text-[#6A040F]" />
              Nominal (Rp)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-sm font-bold text-slate-400 select-none">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                required
                value={amountDisplay}
                onChange={handleAmountChange}
                placeholder="25.000"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] text-base font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 transition-all"
              />
            </div>
          </div>

          {/* Select Kategori */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              <Tag size={14} className="text-[#6A040F]" />
              Kategori {type === "expense" ? "Pengeluaran" : "Pemasukan"}
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] text-sm font-medium text-slate-800 transition-all cursor-pointer"
            >
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Input Catatan */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              <FileText size={14} className="text-[#6A040F]" />
              Catatan
            </label>
            <input
              type="text"
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                type === "expense"
                  ? "Contoh: Makan siang nasi padang"
                  : "Contoh: Uang saku bulan ini"
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] text-sm text-slate-800 placeholder:text-slate-400 transition-all"
            />
          </div>

          {/* Tombol Simpan */}
          <button
            type="submit"
            disabled={loading || !amountDisplay}
            className="w-full py-3.5 mt-2 rounded-xl bg-[#6A040F] hover:bg-[#52030b] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Simpan Transaksi
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}