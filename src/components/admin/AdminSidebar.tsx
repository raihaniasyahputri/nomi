"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Tags,
  BrainCircuit,
  Database,
  ShieldAlert,
  ArrowLeftRight,
  LogOut,
  X,
  ShieldCheck,
} from "lucide-react";

export type AdminTab =
  | "overview"
  | "users"
  | "categories"
  | "ml_models"
  | "ds_dataset"
  | "audit_logs";

interface AdminSidebarProps {
  role: string;
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

export default function AdminSidebar({
  role,
  activeTab,
  setActiveTab,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}: AdminSidebarProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isSuperAdmin = role === "super_admin";
  const isAdmin = role === "admin" || isSuperAdmin;
  const isDataScientist = role === "data_scientist" || isSuperAdmin;

  const menuItems = [
    {
      id: "overview" as AdminTab,
      label: "Ringkasan Sistem",
      icon: LayoutDashboard,
      visible: true,
    },
    {
      id: "users" as AdminTab,
      label: isSuperAdmin ? "Pengguna & Hak Akses" : "Manajemen Pengguna",
      icon: Users,
      visible: isAdmin,
    },
    {
      id: "categories" as AdminTab,
      label: "Kategori Master",
      icon: Tags,
      visible: isAdmin,
    },
    {
      id: "ml_models" as AdminTab,
      label: "Model Registry & Evaluasi",
      icon: BrainCircuit,
      visible: isAdmin || isDataScientist,
    },
    {
      id: "ds_dataset" as AdminTab,
      label: "Dataset Anonim & Klaster",
      icon: Database,
      visible: isDataScientist,
    },
    {
      id: "audit_logs" as AdminTab,
      label: "Audit Log Keamanan",
      icon: ShieldAlert,
      visible: isAdmin,
    },
  ];

  const roleBadge: Record<string, { label: string; color: string }> = {
    super_admin: { label: "Super Admin", color: "bg-amber-400 text-slate-900" },
    admin: { label: "Administrator", color: "bg-rose-200 text-[#6A040F]" },
    data_scientist: { label: "Data Scientist", color: "bg-sky-200 text-slate-900" },
  };

  const badge = roleBadge[role] || { label: role, color: "bg-white/20 text-white" };

  // hapus sesi dan keluar
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("LOGOUT ERROR:", err);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#4A040B] text-white flex flex-col transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* header logo */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white text-[#6A040F] flex items-center justify-center font-extrabold text-lg shadow-sm">
              F
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight block leading-none">
                Finora Console
              </span>
              <span className="text-[11px] text-rose-200/80 font-medium">
                Admin & AI Workspace
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden text-white/70 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* kartu peran aktif */}
        <div className="px-4 pt-5 pb-2">
          <div className="bg-white/10 border border-white/10 rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="text-[#FFBA08]" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-rose-200/70 font-semibold">
                  Peran Aktif
                </p>
                <span
                  className={`inline-block mt-0.5 px-2 py-0.5 rounded-md text-[11px] font-bold ${badge.color}`}
                >
                  {badge.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* navigasi konsol */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-rose-200/50 mb-2">
            Navigasi Konsol
          </p>
          {menuItems
            .filter((item) => item.visible)
            .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-white text-[#6A040F] shadow-md"
                      : "text-rose-100/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        {/* footer aksi */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeftRight size={15} /> Mode Dompet Pribadi
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-200/80 hover:text-white hover:bg-rose-950/60 transition-colors disabled:opacity-50"
          >
            <LogOut size={15} /> {loggingOut ? "Keluar..." : "Keluar Akun"}
          </button>
        </div>
      </aside>
    </>
  );
}