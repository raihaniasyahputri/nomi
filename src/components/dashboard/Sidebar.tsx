"use client";

import {
  LayoutDashboard,
  ArrowRightLeft,
  Target,
  TrendingUp,
  Settings,
  Sparkles,
  X,
  PiggyBank,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (val: boolean) => void;
  setIsPredictOpen?: (val: boolean) => void;
  healthScore: number;
  healthStatus: string;
  healthColor: string;
}

// Render navigasi sidebar
export default function Sidebar({
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  healthScore,
  healthStatus,
  healthColor,
}: SidebarProps) {
  const pathname = usePathname();

  // Tutup menu mobile
  const handleCloseMobile = () => {
    setIsMobileMenuOpen(false);
  };

  // Tentukan class aktif
  const getLinkClass = (path: string) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
      pathname === path
        ? "bg-white/15 text-white shadow-sm"
        : "text-white/70 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden transition-opacity"
          onClick={handleCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#6A040F] text-white flex flex-col h-full shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-lg">
              F
            </div>
            <span className="text-2xl font-bold tracking-tight">Finora</span>
          </div>
          <button
            className="lg:hidden text-white/70 hover:text-white"
            onClick={handleCloseMobile}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 mt-4 overflow-y-auto">
          <Link
            href="/dashboard"
            onClick={handleCloseMobile}
            className={getLinkClass("/dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link
            href="/savings"
            onClick={handleCloseMobile}
            className={getLinkClass("/savings")}
          >
            <PiggyBank size={18} /> Target & Tabungan
          </Link>
          <Link
            href="/transactions"
            onClick={handleCloseMobile}
            className={getLinkClass("/transactions")}
          >
            <ArrowRightLeft size={18} /> Transaksi
          </Link>
          <Link
            href="/budget"
            onClick={handleCloseMobile}
            className={getLinkClass("/budget")}
          >
            <Target size={18} /> Budget
          </Link>

          <div className="pt-4 pb-2 px-4 text-xs font-semibold text-white/50 uppercase tracking-wider">
            Lanjutan
          </div>
          <Link
            href="/predict"
            onClick={handleCloseMobile}
            className={getLinkClass("/predict")}
          >
            <TrendingUp size={18} /> SpendPredict
          </Link>
          <Link
            href="/settings"
            onClick={handleCloseMobile}
            className={getLinkClass("/settings")}
          >
            <Settings size={18} /> Pengaturan
          </Link>
        </nav>

        <div className="p-6 shrink-0">
          <div className="bg-white/10 rounded-2xl p-4 flex flex-col items-center border border-white/5 text-center shadow-inner">
            <p className="text-xs font-medium text-white/80 mb-3">
              Financial Health
            </p>
            <div
              className={`relative w-20 h-20 rounded-full border-4 flex items-center justify-center ${healthColor}`}
            >
              <span className="text-xl font-bold text-white">
                {healthScore}
                <span className="text-xs font-normal text-white/70">/100</span>
              </span>
            </div>
            <p
              className={`text-[11px] mt-2 font-bold flex items-center gap-1 ${
                healthColor.split(" ")[1] || "text-white"
              }`}
            >
              <Sparkles size={12} /> {healthStatus}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}