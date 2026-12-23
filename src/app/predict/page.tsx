"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  Sparkles,
  Calendar,
  Activity,
  AlertCircle,
  CheckCircle2,
  Menu,
  BrainCircuit,
  Bot,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import Sidebar from "@/components/dashboard/Sidebar";
import ProfileDropdown from "@/components/dashboard/ProfileDropdown";
import {
  calculateSmartBudget,
  calculateHealthScore,
  classifySpendingCluster,
  formatAxisCurrency,
} from "@/lib/aiBudgeting";

// Render halaman SpendPredict
export default function SpendPredictPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [predictData, setPredictData] = useState<any>(null);
  const [userName, setUserName] = useState("Teman Finora");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [aiInsight, setAiInsight] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Ambil data prediksi
  const fetchPredictPageData = async () => {
    try {
      setLoading(true);
      const [resTx, resPredict] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/predict"),
      ]);

      if (resTx.ok) {
        const txData = await resTx.json();
        setTransactions(txData.transactions || []);
        if (txData.userName) setUserName(txData.userName);
        else if (txData.email) setUserName(txData.email.split("@")[0]);
      }

      if (resPredict.ok) {
        const predJson = await resPredict.json();
        setPredictData(predJson);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictPageData();
  }, []);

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
  const actualExpenses = {
    primer: actualPrimer,
    sekunder: actualSekunder,
    tersier: actualTersier,
  };

  const smartBudget = calculateSmartBudget(totalIncome, actualExpenses);
  const clusterInfo = classifySpendingCluster(actualExpenses);
  const health = calculateHealthScore(
    totalIncome,
    totalExpense,
    actualExpenses,
    smartBudget.tersierMax
  );

  const predictedSpend = predictData?.predictedNextMonth || 0;
  const dailyRate = predictData?.dailyRate || 0;
  const isOverBudgetPredicted = totalIncome > 0 && predictedSpend > totalIncome;

  const chartData = [
    { name: "Pemasukan", amount: totalIncome, color: "#059669" },
    { name: "Pengeluaran Ini", amount: totalExpense, color: "#DC2F02" },
    { name: "Prediksi Depan", amount: predictedSpend, color: "#6A040F" },
  ];

  // Minta insight AI
  const handleGenerateAiInsight = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          income: totalIncome,
          expense: totalExpense,
          predictedNextMonth: predictedSpend,
          clusterLabel: predictData?.clusterLabel || clusterInfo.label,
        }),
      });
      const data = await res.json();
      setAiInsight(data.insight || "Tidak ada respons dari AI Agent.");
    } catch {
      setAiInsight(
        "AI Agent (Ollama) belum aktif. Pastikan server Ollama sudah berjalan di komputer kamu."
      );
    } finally {
      setAiLoading(false);
    }
  };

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
                SpendPredict Engine
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Analisis pola belanja K-Means & proyeksi pengeluaran bulan depan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ProfileDropdown name={userName} roleLabel="Pengguna Finora" />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-6 pb-8">
            {/* Banner Prediksi Utama */}
            <div className="bg-gradient-to-r from-[#6A040F] via-[#800f1a] to-[#9d0208] rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-52 h-52 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-2 relative z-10 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold border border-white/15">
                    <BrainCircuit size={14} /> {predictData?.method || "Baseline Laju Harian"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-200 px-3 py-1 rounded-full text-xs font-bold border border-amber-300/30">
                    <Sparkles size={13} /> {predictData?.clusterLabel || clusterInfo.label}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Proyeksi Pengeluaran Bulan Depan
                </h2>
                <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                  Dihitung otomatis dari laju pengeluaran harianmu bulan ini dan
                  pengelompokan pola belanja agar keuangan tetap aman hingga akhir periode.
                </p>
              </div>

              <div className="relative z-10 bg-white/10 border border-white/20 rounded-2xl p-5 text-center md:text-right min-w-[230px] w-full md:w-auto backdrop-blur-sm">
                <p className="text-xs text-white/75">Estimasi Total Bulan Depan</p>
                <p className="text-3xl font-extrabold text-amber-300 mt-1">
                  {loading ? "..." : `Rp ${predictedSpend.toLocaleString("id-ID")}`}
                </p>
                <button
                  onClick={fetchPredictPageData}
                  className="mt-3 w-full py-2 bg-white text-[#6A040F] hover:bg-slate-100 transition rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <RefreshCw size={13} /> Perbarui Hitungan
                </button>
              </div>
            </div>

            {/* Peringatan Anggaran */}
            {isOverBudgetPredicted && (
              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800">
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-600" />
                <p className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-bold">Peringatan Prediksi:</span> Estimasi
                  pengeluaran bulan depan berpotensi melebihi total pemasukanmu saat ini.
                  Pertimbangkan untuk menekan pengeluaran di kategori Tersier.
                </p>
              </div>
            )}

            {/* 3 Metrik Data Science */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center shrink-0">
                  <TrendingUp size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Pengeluaran Bulan Ini</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {(predictData?.totalExpenseThisMonth ?? totalExpense).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Activity size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Laju Harian (Rata-rata)</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {Math.round(dailyRate).toLocaleString("id-ID")} / hari
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Calendar size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Basis Hari Bulan Depan</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {predictData?.daysInNextMonth || 30} Hari
                  </p>
                </div>
              </div>
            </div>

            {/* Grid Grafik & Klaster */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Grafik Perbandingan */}
              <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm min-w-0">
                <div className="mb-5">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <TrendingUp size={18} className="text-[#6A040F]" />
                    Perbandingan Pemasukan vs Proyeksi
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Visualisasi posisi pengeluaran bulan ini dan estimasi bulan depan
                  </p>
                </div>

                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "#475569" }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        width={60}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        tickFormatter={formatAxisCurrency}
                      />
                      <Tooltip
                        formatter={(value: any) =>
                          new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(Number(value))
                        }
                      />
                      <Bar dataKey="amount" radius={[10, 10, 0, 0]} maxBarSize={68}>
                        {chartData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Kartu Klaster K-Means & AI Agent */}
              <div className="space-y-6">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">
                      Hasil Klaster K-Means
                    </h3>
                    <span className="text-[10px] font-bold bg-rose-50 text-[#6A040F] px-2 py-1 rounded-md">
                      Data Science
                    </span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <p className="text-sm font-extrabold text-[#6A040F] flex items-center gap-1.5">
                      <CheckCircle2 size={16} />
                      {predictData?.clusterLabel || clusterInfo.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      {predictData?.clusterDesc || clusterInfo.desc}
                    </p>
                  </div>
                </div>

                {/* Kartu AI Agent Ollama */}
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#6A040F] text-white flex items-center justify-center">
                      <Bot size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">Finora AI Insight</h3>
                      <p className="text-[11px] text-slate-500">Rekomendasi personal Ollama</p>
                    </div>
                  </div>

                  {aiInsight && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {aiInsight}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleGenerateAiInsight}
                    disabled={aiLoading}
                    className="w-full py-2.5 rounded-xl bg-[#6A040F] hover:bg-[#52030b] text-white text-xs font-bold flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Menganalisis...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Minta Rekomendasi AI
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}