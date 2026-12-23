"use client";

import { useEffect, useState } from "react";
import {
  Target,
  Wallet,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Menu,
  SlidersHorizontal,
  ShieldCheck,
  BookOpen,
  Gamepad2,
  X,
  Banknote,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import ProfileDropdown from "@/components/dashboard/ProfileDropdown";
import { calculateSmartBudget, calculateHealthScore } from "@/lib/aiBudgeting";

// Format angka rupiah
function formatRupiah(value: string | number): string {
  if (!value) return "";
  const raw = value.toString().replace(/\D/g, "");
  if (!raw) return "";
  return Number(raw).toLocaleString("id-ID");
}

// Render halaman budget
export default function BudgetPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [userName, setUserName] = useState("Teman Finora");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customBudgetInput, setCustomBudgetInput] = useState("");
  const [customBudget, setCustomBudget] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Ambil data transaksi
  const fetchBudgetData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/transactions");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
        if (data.userName) setUserName(data.userName);
        else if (data.email) setUserName(data.email.split("@")[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgetData();
  }, []);

  // Simpan budget kustom
  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(customBudgetInput.replace(/\D/g, ""));
    if (numeric > 0) {
      setCustomBudget(numeric);
    }
    setIsModalOpen(false);
  };

  // Hitung pemasukan pengeluaran
  let totalIncome = 0;
  let actualPrimer = 0;
  let actualSekunder = 0;
  let actualTersier = 0;

  transactions.forEach((t) => {
    const amt = parseFloat(t.amount) || 0;
    if (t.type === "income") {
      totalIncome += amt;
    } else if (t.type === "expense") {
      const noteLower = (t.notes || "").toLowerCase();
      if (noteLower.includes("makan") || noteLower.includes("kos") || noteLower.includes("ukt")) {
        actualPrimer += amt;
      } else if (noteLower.includes("kuota") || noteLower.includes("buku") || noteLower.includes("sewa")) {
        actualSekunder += amt;
      } else {
        actualTersier += amt;
      }
    }
  });

  const totalExpense = actualPrimer + actualSekunder + actualTersier;
  const activeBudgetBase = customBudget ?? totalIncome;
  const actualExpenses = {
    primer: actualPrimer,
    sekunder: actualSekunder,
    tersier: actualTersier,
  };

  const smartBudget = calculateSmartBudget(activeBudgetBase, actualExpenses);
  const health = calculateHealthScore(
    totalIncome,
    totalExpense,
    actualExpenses,
    smartBudget.tersierMax
  );
  const remainingBudget = Math.max(0, activeBudgetBase - totalExpense);
  const isOverOverall = activeBudgetBase > 0 && totalExpense > activeBudgetBase;

  const budgetCategories = [
    {
      id: "primer",
      title: "Primer (Kebutuhan Pokok)",
      desc: "Makan harian, kos, listrik, dan kebutuhan kuliah utama",
      actual: actualPrimer,
      limit: smartBudget.primerMax,
      percentAllocation: smartBudget.primerPercent,
      icon: <ShieldCheck size={20} />,
    },
    {
      id: "sekunder",
      title: "Sekunder (Pendukung)",
      desc: "Kuota internet, buku, alat tulis, dan transportasi",
      actual: actualSekunder,
      limit: smartBudget.sekunderMax,
      percentAllocation: smartBudget.sekunderPercent,
      icon: <BookOpen size={20} />,
    },
    {
      id: "tersier",
      title: "Tersier (Gaya Hidup)",
      desc: "Nongkrong, hiburan, langganan digital, dan hobi",
      actual: actualTersier,
      limit: smartBudget.tersierMax,
      percentAllocation: smartBudget.tersierPercent,
      icon: <Gamepad2 size={20} />,
    },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-800 relative">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setIsPredictOpen={() => {}}
        healthScore={health.score}
        healthStatus={health.status}
        healthColor={health.color}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            <button
              className="lg:hidden p-2 -ml-2 text-slate-600 rounded-lg hover:bg-slate-100"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="font-extrabold text-lg text-slate-900 tracking-tight leading-tight">
                Perencanaan Budget
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Pantau batas alokasi kebutuhan Primer, Sekunder, dan Tersier
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ProfileDropdown name={userName} roleLabel="Pengguna Finora" />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-6 pb-8">
            {/* Banner Utama */}
            <div className="bg-gradient-to-r from-[#6A040F] via-[#800f1a] to-[#9d0208] rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-1.5 relative z-10">
                <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold border border-white/15">
                  <Sparkles size={13} /> Smart AI Allocation
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Atur Batas Pengeluaranmu
                </h2>
                <p className="text-white/80 text-xs sm:text-sm max-w-xl">
                  {smartBudget.aiNote}
                </p>
              </div>
              <button
                onClick={() => {
                  setCustomBudgetInput(activeBudgetBase ? activeBudgetBase.toString() : "");
                  setIsModalOpen(true);
                }}
                className="relative z-10 flex items-center gap-2 px-5 py-3 bg-white text-[#6A040F] hover:bg-slate-100 active:scale-[0.98] rounded-xl text-sm font-bold shadow-sm transition-all shrink-0"
              >
                <SlidersHorizontal size={17} /> Sesuaikan Budget
              </button>
            </div>

            {/* Ringkasan Statistik */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center shrink-0">
                  <Target size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    {customBudget ? "Budget Kustom Aktif" : "Total Pemasukan"}
                  </p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {activeBudgetBase.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <TrendingDown size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Terpakai Bulan Ini</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {totalExpense.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    isOverOverall
                      ? "bg-rose-50 text-rose-600"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  <Wallet size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Sisa Anggaran</p>
                  <p
                    className={`text-lg font-extrabold truncate ${
                      isOverOverall ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    Rp {remainingBudget.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
            </div>

            {/* Peringatan Global */}
            {isOverOverall && (
              <div className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-bold">Peringatan Anggaran:</span> Total pengeluaran
                  kamu bulan ini sudah melebihi batas anggaran aktif. Disarankan untuk
                  menahan pengeluaran di kategori Tersier.
                </p>
              </div>
            )}

            {/* Daftar Alokasi Kategori */}
            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center text-xs text-slate-400 border border-slate-100">
                Memuat data alokasi budget...
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {budgetCategories.map((item) => {
                  const pct =
                    item.limit > 0
                      ? Math.min(Math.round((item.actual / item.limit) * 100), 100)
                      : 0;
                  const isOver = item.limit > 0 && item.actual > item.limit;

                  return (
                    <div
                      key={item.id}
                      className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                              isOver
                                ? "bg-rose-50 text-rose-600"
                                : "bg-rose-50 text-[#6A040F]"
                            }`}
                          >
                            {item.icon}
                          </div>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                              isOver
                                ? "bg-rose-50 text-rose-600 border-rose-200"
                                : "bg-emerald-50 text-emerald-600 border-emerald-200"
                            }`}
                          >
                            Porsi {item.percentAllocation}%
                          </span>
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900 text-base">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between items-baseline text-sm">
                          <span className="font-extrabold text-slate-900">
                            Rp {item.actual.toLocaleString("id-ID")}
                          </span>
                          <span className="text-xs text-slate-400">
                            / Rp {item.limit.toLocaleString("id-ID")}
                          </span>
                        </div>

                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOver
                                ? "bg-rose-500"
                                : pct >= 80
                                ? "bg-amber-500"
                                : "bg-[#6A040F]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-medium pt-1">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              isOver ? "text-rose-600 font-bold" : "text-emerald-600"
                            }`}
                          >
                            {isOver ? (
                              <>
                                <AlertCircle size={13} /> Melebihi Batas
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={13} /> Aman ({pct}%)
                              </>
                            )}
                          </span>
                          <span className="text-slate-500">
                            {isOver
                              ? `Lebih Rp ${(item.actual - item.limit).toLocaleString("id-ID")}`
                              : `Sisa Rp ${(item.limit - item.actual).toLocaleString("id-ID")}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Sesuaikan Budget */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-100 space-y-5 animate-fade-up"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center">
                  <SlidersHorizontal size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    Sesuaikan Budget Bulanan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ubah acuan batas alokasi kategori
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  <Banknote size={14} className="text-[#6A040F]" />
                  Target Budget Bulanan (Rp)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-sm font-bold text-slate-400 select-none">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={customBudgetInput ? formatRupiah(customBudgetInput) : ""}
                    onChange={(e) =>
                      setCustomBudgetInput(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="2.000.000"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] transition"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setCustomBudget(null);
                    setIsModalOpen(false);
                  }}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Reset ke Pemasukan
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[#6A040F] hover:bg-[#52030b] text-white text-xs font-bold shadow-sm transition"
                >
                  Terapkan Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}