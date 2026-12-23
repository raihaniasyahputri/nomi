"use client";

import { useEffect, useState } from "react";
import {
  PiggyBank,
  Plus,
  Target,
  Shield,
  Laptop,
  GraduationCap,
  Car,
  Palmtree,
  Menu,
  CheckCircle2,
  Wallet,
  Banknote,
  FileText,
  Sparkles,
  TrendingUp,
  X,
  Loader2,
  Coins,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";

type FilterStatus = "all" | "active" | "completed";

// Format angka rupiah
function formatRupiah(value: string | number): string {
  if (!value) return "";
  const raw = value.toString().replace(/\D/g, "");
  if (!raw) return "";
  return Number(raw).toLocaleString("id-ID");
}

// Render halaman tabungan
export default function SavingsPage() {
  const [goals, setGoals] = useState<any[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [depositType, setDepositType] = useState<"virtual" | "finora">("virtual");
  const [filter, setFilter] = useState<FilterStatus>("all");

  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [categoryIcon, setCategoryIcon] = useState("Shield");
  const [depositAmount, setDepositAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Ambil daftar target
  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/savings");
      if (res.ok) {
        const data = await res.json();
        setGoals(data.goals || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Buat target baru
  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = parseFloat(targetAmount);
    if (!numericTarget || numericTarget <= 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          targetAmount: numericTarget,
          categoryIcon,
        }),
      });
      if (res.ok) {
        setTitle("");
        setTargetAmount("");
        setCategoryIcon("Shield");
        setIsModalOpen(false);
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Setor dana tabungan
  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericDeposit = parseFloat(depositAmount);
    if (!selectedGoal || !numericDeposit || numericDeposit <= 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/savings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedGoal.id,
          addAmount: numericDeposit,
          type: depositType,
        }),
      });
      if (res.ok) {
        setDepositAmount("");
        setSelectedGoal(null);
        setIsDepositModalOpen(false);
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Render ikon kategori
  const renderIcon = (iconName: string, size = 22) => {
    switch (iconName) {
      case "Shield":
        return <Shield size={size} />;
      case "Laptop":
        return <Laptop size={size} />;
      case "GraduationCap":
        return <GraduationCap size={size} />;
      case "Car":
        return <Car size={size} />;
      case "Palmtree":
        return <Palmtree size={size} />;
      default:
        return <Target size={size} />;
    }
  };

  // Hitung ringkasan statistik
  const totalSaved = goals.reduce(
    (sum, g) => sum + (parseFloat(g.currentAmount) || 0),
    0
  );
  const totalTarget = goals.reduce(
    (sum, g) => sum + (parseFloat(g.targetAmount) || 0),
    0
  );
  const completedCount = goals.filter(
    (g) => parseFloat(g.currentAmount) >= parseFloat(g.targetAmount)
  ).length;
  const overallProgress =
    totalTarget > 0 ? Math.min(Math.round((totalSaved / totalTarget) * 100), 100) : 0;

  // Saring daftar target
  const filteredGoals = goals.filter((goal) => {
    const isCompleted =
      parseFloat(goal.currentAmount) >= parseFloat(goal.targetAmount);
    if (filter === "active") return !isCompleted;
    if (filter === "completed") return isCompleted;
    return true;
  });

  const iconOptions = [
    { id: "Shield", label: "Darurat", icon: <Shield size={18} /> },
    { id: "Laptop", label: "Gadget", icon: <Laptop size={18} /> },
    { id: "GraduationCap", label: "Kuliah", icon: <GraduationCap size={18} /> },
    { id: "Car", label: "Kendaraan", icon: <Car size={18} /> },
    { id: "Palmtree", label: "Liburan", icon: <Palmtree size={18} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-800 relative">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setIsPredictOpen={() => {}}
        healthScore={85}
        healthStatus="Sangat Optimal"
        healthColor="border-emerald-400 text-emerald-400"
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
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
                Target & Pos Tabungan
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Pisahkan dana impian agar tidak tercampur pengeluaran harian
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#6A040F] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              TF
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-6 pb-8">
            {/* Banner Utama */}
            <div className="bg-gradient-to-r from-[#6A040F] via-[#800f1a] to-[#9d0208] rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-2 relative z-10">
                <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/15">
                  <Sparkles size={13} /> Alokasi Finansial Fleksibel
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Rencanakan Masa Depanmu
                </h2>
                <p className="text-white/80 text-xs sm:text-sm max-w-xl leading-relaxed">
                  Sisihkan dana secara berkala untuk pos darurat, perangkat belajar,
                  maupun kebutuhan wisuda dengan progres yang terukur.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="relative z-10 flex items-center gap-2 px-5 py-3 bg-white text-[#6A040F] hover:bg-slate-100 active:scale-[0.98] rounded-xl text-sm font-bold shadow-sm transition-all shrink-0"
              >
                <Plus size={18} /> Buat Target Baru
              </button>
            </div>

            {/* Ringkasan Statistik */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center shrink-0">
                  <Coins size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Total Dana Terkumpul</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {totalSaved.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Target size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Total Target Aktif</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {totalTarget.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <TrendingUp size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Progres Keseluruhan</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {overallProgress}%{" "}
                    <span className="text-xs font-medium text-slate-400">
                      ({completedCount}/{goals.length} selesai)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Filter Tab */}
            {goals.length > 0 && (
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h3 className="font-bold text-sm text-slate-800">
                  Daftar Pos Tabungan ({filteredGoals.length})
                </h3>
                <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Aktif" },
                    { id: "completed", label: "Tercapai" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFilter(tab.id as FilterStatus)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        filter === tab.id
                          ? "bg-[#6A040F] text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Grid Pos Tabungan */}
            {goals.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm space-y-4">
                <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto text-[#6A040F]">
                  <PiggyBank size={32} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 text-base">
                    Belum Ada Target Finansial
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Mulai buat pos alokasi pertama Anda agar pengelolaan dana darurat
                    dan kebutuhan penting menjadi lebih terstruktur.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6A040F] hover:bg-[#52030b] text-white text-xs font-bold rounded-xl shadow-sm transition"
                >
                  <Plus size={16} /> Tambah Target Pertama
                </button>
              </div>
            ) : filteredGoals.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 text-xs text-slate-500">
                Tidak ada pos tabungan pada kategori filter ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredGoals.map((goal) => {
                  const current = parseFloat(goal.currentAmount) || 0;
                  const target = parseFloat(goal.targetAmount) || 1;
                  const percentage = Math.min(Math.round((current / target) * 100), 100);
                  const remaining = Math.max(0, target - current);
                  const isCompleted = percentage >= 100;

                  return (
                    <div
                      key={goal.id}
                      className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all shadow-sm flex flex-col justify-between gap-5"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                              isCompleted
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : "bg-rose-50 text-[#6A040F] border-rose-100"
                            }`}
                          >
                            {renderIcon(goal.categoryIcon)}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base capitalize">
                              {goal.title}
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {isCompleted ? "Target tercapai" : "Pos alokasi aktif"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shrink-0 ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-rose-50 text-[#6A040F] border border-rose-100"
                          }`}
                        >
                          {isCompleted && <CheckCircle2 size={12} />}
                          {percentage}%
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between items-baseline text-sm">
                          <span className="font-extrabold text-slate-900">
                            Rp {current.toLocaleString("id-ID")}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            dari Rp {target.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCompleted
                                ? "bg-emerald-500"
                                : "bg-gradient-to-r from-[#6A040F] to-[#b91c1c]"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        {!isCompleted && (
                          <p className="text-[11px] text-slate-500">
                            Kurang{" "}
                            <span className="font-bold text-slate-700">
                              Rp {remaining.toLocaleString("id-ID")}
                            </span>{" "}
                            lagi untuk mencapai target
                          </p>
                        )}
                      </div>

                      {!isCompleted ? (
                        <button
                          onClick={() => {
                            setSelectedGoal(goal);
                            setIsDepositModalOpen(true);
                          }}
                          className="w-full py-3 bg-slate-50 hover:bg-[#6A040F] hover:text-white text-slate-700 font-bold text-xs rounded-xl border border-slate-200/80 hover:border-[#6A040F] transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={16} /> Setor Dana Tabungan
                        </button>
                      ) : (
                        <div className="w-full py-3 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-100 flex items-center justify-center gap-2">
                          <CheckCircle2 size={16} /> Target Selesai Terkumpul!
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Tambah Target */}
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
                  <Target size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    Buat Pos Target Baru
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tentukan nama & nominal impianmu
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

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  <FileText size={14} className="text-[#6A040F]" />
                  Nama Pos / Kebutuhan
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Dana Darurat / Laptop Baru"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] transition"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  <Banknote size={14} className="text-[#6A040F]" />
                  Target Nominal (Rp)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-sm font-bold text-slate-400 select-none">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={targetAmount ? formatRupiah(targetAmount) : ""}
                    onChange={(e) =>
                      setTargetAmount(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="1.500.000"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm font-bold text-slate-900 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] transition"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                  <Sparkles size={14} className="text-[#6A040F]" />
                  Pilih Ikon Kategori
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {iconOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategoryIcon(item.id)}
                      className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border transition-all ${
                        categoryIcon === item.id
                          ? "border-[#6A040F] bg-rose-50 text-[#6A040F] shadow-sm"
                          : "border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {item.icon}
                      <span className="text-[10px] font-semibold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#6A040F] hover:bg-[#52030b] text-white text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  Simpan Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Setor Dana */}
      {isDepositModalOpen && selectedGoal && (
        <div
          onClick={() => setIsDepositModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-100 space-y-5 animate-fade-up"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center">
                  <PiggyBank size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    Setor Dana Tabungan
                  </h3>
                  <p className="text-xs text-slate-500 capitalize">
                    Untuk: {selectedGoal.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDepositModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleDeposit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDepositType("virtual")}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    depositType === "virtual"
                      ? "border-[#6A040F] bg-rose-50/70 ring-2 ring-[#6A040F]/10"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#6A040F] mb-2">
                    <PiggyBank size={18} />
                  </div>
                  <p className="font-bold text-xs text-slate-900">Setor Virtual</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Tambah tabungan mandiri
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDepositType("finora")}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    depositType === "finora"
                      ? "border-[#6A040F] bg-rose-50/70 ring-2 ring-[#6A040F]/10"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-600 mb-2">
                    <Wallet size={18} />
                  </div>
                  <p className="font-bold text-xs text-slate-900">Dari Pemasukan</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Alokasi dari saldo utama
                  </p>
                </button>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  <Banknote size={14} className="text-[#6A040F]" />
                  Nominal Setoran (Rp)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-sm font-bold text-slate-400 select-none">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={depositAmount ? formatRupiah(depositAmount) : ""}
                    onChange={(e) =>
                      setDepositAmount(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="100.000"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm font-bold text-slate-900 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] transition"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDepositModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#6A040F] hover:bg-[#52030b] text-white text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  Konfirmasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}