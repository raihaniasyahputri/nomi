"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Plus,
  Search,
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  Calendar,
  Menu,
  Filter,
  FileText,
} from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import ProfileDropdown from "@/components/dashboard/ProfileDropdown";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";

type FilterType = "all" | "income" | "expense";

// Format tanggal lokal
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Render halaman transaksi
export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [userName, setUserName] = useState("Teman Finora");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Ambil data transaksi
  const fetchTransactions = async () => {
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
    fetchTransactions();
  }, []);

  // Saring daftar transaksi
  const filteredTransactions = transactions.filter((t) => {
    const matchesType = filterType === "all" || t.type === filterType;
    const noteText = (t.notes || "").toLowerCase();
    const matchesSearch = noteText.includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Hitung ringkasan angka
  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const netBalance = totalIncome - totalExpense;

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-800 relative">
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchTransactions}
      />

      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setIsPredictOpen={() => {}}
        healthScore={85}
        healthStatus="Sangat Optimal"
        healthColor="border-emerald-400 text-emerald-400"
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
                Riwayat Transaksi
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Pantau seluruh arus kas pemasukan dan pengeluaranmu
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
                  <ArrowLeftRight size={13} /> Buku Kas Digital
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Kelola Catatan Keuangan
                </h2>
                <p className="text-white/80 text-xs sm:text-sm max-w-xl">
                  Cari, saring, dan evaluasi setiap transaksi agar kondisi keuangan
                  tetap terkendali hingga akhir bulan.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="relative z-10 flex items-center gap-2 px-5 py-3 bg-white text-[#6A040F] hover:bg-slate-100 active:scale-[0.98] rounded-xl text-sm font-bold shadow-sm transition-all shrink-0"
              >
                <Plus size={18} /> Catat Transaksi
              </button>
            </div>

            {/* Ringkasan Statistik */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ArrowDownRight size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Total Pemasukan</p>
                  <p className="text-lg font-extrabold text-emerald-600 truncate">
                    Rp {totalIncome.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <ArrowUpRight size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Total Pengeluaran</p>
                  <p className="text-lg font-extrabold text-rose-600 truncate">
                    Rp {totalExpense.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#6A040F] flex items-center justify-center shrink-0">
                  <Wallet size={22} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Arus Kas Bersih</p>
                  <p className="text-lg font-extrabold text-slate-900 truncate">
                    Rp {netBalance.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
            </div>

            {/* Toolbar Pencarian & Filter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan transaksi..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6A040F]/15 focus:border-[#6A040F] transition"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter size={15} className="text-slate-400 hidden sm:block" />
                <div className="inline-flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "income", label: "Pemasukan" },
                    { id: "expense", label: "Pengeluaran" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterType(tab.id as FilterType)}
                      className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        filterType === tab.id
                          ? "bg-[#6A040F] text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tabel Transaksi */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  Memuat riwayat transaksi...
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <div className="w-14 h-14 bg-rose-50 text-[#6A040F] rounded-2xl flex items-center justify-center mx-auto">
                    <FileText size={26} />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    Tidak Ada Transaksi Ditemukan
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Coba ubah kata kunci pencarian atau tambahkan catatan transaksi baru.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3.5 px-5">Transaksi</th>
                        <th className="py-3.5 px-5">Tipe</th>
                        <th className="py-3.5 px-5">Tanggal</th>
                        <th className="py-3.5 px-5 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredTransactions.map((t) => {
                        const isIncome = t.type === "income";
                        const amt = parseFloat(t.amount) || 0;

                        return (
                          <tr
                            key={t.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                    isIncome
                                      ? "bg-emerald-50 text-emerald-600"
                                      : "bg-rose-50 text-rose-600"
                                  }`}
                                >
                                  {isIncome ? (
                                    <ArrowDownRight size={17} />
                                  ) : (
                                    <ArrowUpRight size={17} />
                                  )}
                                </div>
                                <span className="font-semibold text-slate-800">
                                  {t.notes || "Tanpa catatan"}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                  isIncome
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    : "bg-rose-50 text-rose-700 border border-rose-100"
                                }`}
                              >
                                {isIncome ? "Pemasukan" : "Pengeluaran"}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar size={13} className="text-slate-400" />
                                {formatDate(t.createdAt)}
                              </span>
                            </td>
                            <td
                              className={`py-4 px-5 text-right font-extrabold whitespace-nowrap ${
                                isIncome ? "text-emerald-600" : "text-rose-600"
                              }`}
                            >
                              {isIncome ? "+" : "-"} Rp{" "}
                              {amt.toLocaleString("id-ID")}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}