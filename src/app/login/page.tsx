"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  TrendingUp,
  ShieldCheck,
  PieChart,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import Toast from "@/components/ui/Toast";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setInlineError(null);
    setToast(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Email atau kata sandi tidak sesuai.");
      }

      // alihkan tanpa jeda
      const targetPath = data.redirectTo || "/dashboard";
      setToast({ message: "Berhasil masuk! Mengalihkan...", type: "success" });
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setInlineError(err.message);
      setToast({ message: err.message, type: "error" });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Panel Kiri: Branding & Nilai Produk */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[54%] bg-gradient-to-br from-[#6A040F] via-[#54040C] to-[#360208] text-white p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        {/* Aksen Latar */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-[#FFBA08]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white text-[#6A040F] font-extrabold text-2xl flex items-center justify-center shadow-lg">
            F
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight block leading-none">
              Finora
            </span>
            <span className="text-xs text-rose-200/80 font-medium">
              Smart Personal Finance
            </span>
          </div>
        </div>

        {/* Highlight Utama */}
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
            <Sparkles size={14} /> Didukung AI SpendPredict Engine
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
            Kelola arus kas lebih cerdas dan terukur setiap hari.
          </h2>

          <p className="text-sm xl:text-base text-rose-100/80 leading-relaxed">
            Catat pemasukan dan pengeluaran, pantau alokasi Primer, Sekunder, dan Tersier, serta dapatkan proyeksi anggaran bulan depan dalam satu dashboard terpadu.
          </p>

          {/* Daftar Fitur */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3.5 text-sm text-rose-50/90">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <TrendingUp size={18} className="text-[#FFBA08]" />
              </div>
              <span>Proyeksi pengeluaran otomatis berbasis riwayat transaksi</span>
            </div>
            <div className="flex items-center gap-3.5 text-sm text-rose-50/90">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <PieChart size={18} className="text-[#FFBA08]" />
              </div>
              <span>Analisis porsi kebutuhan dan target tabungan real-time</span>
            </div>
            <div className="flex items-center gap-3.5 text-sm text-rose-50/90">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck size={18} className="text-[#FFBA08]" />
              </div>
              <span>Keamanan data berlapis dengan kontrol akses berbasis peran</span>
            </div>
          </div>
        </div>

        {/* Footer Panel Kiri */}
        <div className="relative z-10 flex items-center justify-between text-xs text-rose-200/70 pt-6 border-t border-white/10">
          <span>© 2026 Finora. Hak cipta dilindungi.</span>
          <span className="flex items-center gap-1.5">
            <Lock size={12} /> Koneksi Terenkripsi
          </span>
        </div>
      </div>

      {/* Panel Kanan: Form Login */}
      <div className="w-full lg:w-1/2 xl:w-[46%] flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-white">
        {/* Tombol Kembali */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#6A040F] transition-colors"
          >
            <ArrowLeft size={15} /> Kembali ke Beranda
          </Link>

          {/* Logo versi mobile */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#6A040F] text-white font-bold text-base flex items-center justify-center">
              F
            </div>
            <span className="font-extrabold text-slate-900 text-sm">Finora</span>
          </div>
        </div>

        {/* Area Form */}
        <div className="w-full max-w-md mx-auto my-auto py-8 space-y-7">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Selamat Datang Kembali
            </h1>
            <p className="text-slate-500 text-sm">
              Masuk ke akun Finora Anda untuk melanjutkan pengelolaan keuangan.
            </p>
          </div>

          {/* Pesan Error Inline */}
          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{inlineError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
              >
                Alamat Email
              </label>
              <div className="relative group">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#6A040F] transition-colors pointer-events-none"
                />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder="nama@email.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:outline-none focus:border-[#6A040F] focus:ring-4 focus:ring-[#6A040F]/10 transition-all"
                />
              </div>
            </div>

            {/* Input Kata Sandi */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
                >
                  Kata Sandi
                </label>
              </div>
              <div className="relative group">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#6A040F] transition-colors pointer-events-none"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder="Masukkan kata sandi Anda"
                  className="w-full pl-11 pr-11 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:outline-none focus:border-[#6A040F] focus:ring-4 focus:ring-[#6A040F]/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Tombol Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#6A040F] hover:bg-[#52030C] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md shadow-[#6A040F]/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Memverifikasi akun...
                </>
              ) : (
                <>
                  Masuk ke Akun
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* Tautan Daftar */}
          <div className="pt-4 border-t border-slate-100 text-center text-sm text-slate-500">
            Belum memiliki akun Finora?{" "}
            <Link
              href="/register"
              className="text-[#6A040F] font-bold hover:underline"
            >
              Daftar sekarang
            </Link>
          </div>
        </div>

        {/* Footer Mobile */}
        <p className="text-center text-[11px] text-slate-400 lg:text-left">
          Dengan masuk, Anda menjaga data keuangan tetap aman dalam satu sesi terenkripsi.
        </p>
      </div>
    </div>
  );
}