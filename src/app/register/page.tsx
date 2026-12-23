"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  User,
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

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    analyticsConsent: false,
  });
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
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          analyticsConsent: formData.analyticsConsent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Pendaftaran akun gagal.");
      }

      // alihkan ke login
      setToast({ message: "Akun berhasil dibuat! Silakan masuk.", type: "success" });
      router.push("/login");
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

      {/* panel kiri branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[54%] bg-gradient-to-br from-[#6A040F] via-[#54040C] to-[#360208] text-white p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-[#FFBA08]/10 rounded-full blur-3xl pointer-events-none" />

        {/* logo brand */}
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

        {/* highlight fitur */}
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
            <Sparkles size={14} /> Didukung AI SpendPredict Engine
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
            Mulai langkah cerdas mengatur keuangan pribadi Anda.
          </h2>

          <p className="text-sm xl:text-base text-rose-100/80 leading-relaxed">
            Daftar gratis dalam hitungan detik untuk mencatat arus kas, memantau target tabungan, dan mendapatkan rekomendasi alokasi anggaran berbasis AI.
          </p>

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
              <span>Privasi terjaga dengan kendali penuh persetujuan analitik</span>
            </div>
          </div>
        </div>

        {/* footer panel kiri */}
        <div className="relative z-10 flex items-center justify-between text-xs text-rose-200/70 pt-6 border-t border-white/10">
          <span>© 2026 Finora. Hak cipta dilindungi.</span>
          <span className="flex items-center gap-1.5">
            <Lock size={12} /> Koneksi Terenkripsi
          </span>
        </div>
      </div>

      {/* panel kanan form */}
      <div className="w-full lg:w-1/2 xl:w-[46%] flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-white">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#6A040F] transition-colors"
          >
            <ArrowLeft size={15} /> Kembali ke Beranda
          </Link>

          {/* logo mobile */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#6A040F] text-white font-bold text-base flex items-center justify-center">
              F
            </div>
            <span className="font-extrabold text-slate-900 text-sm">Finora</span>
          </div>
        </div>

        {/* area form */}
        <div className="w-full max-w-md mx-auto my-auto py-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Buat Akun Finora
            </h1>
            <p className="text-slate-500 text-sm">
              Yuk, mulai perjalanan kelola keuangan Anda bersama Finora.
            </p>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{inlineError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* input nama */}
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
              >
                Nama Lengkap
              </label>
              <div className="relative group">
                <User
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#6A040F] transition-colors pointer-events-none"
                />
                <input
                  id="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:outline-none focus:border-[#6A040F] focus:ring-4 focus:ring-[#6A040F]/10 transition-all"
                />
              </div>
            </div>

            {/* input email */}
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

            {/* input kata sandi */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
              >
                Kata Sandi
              </label>
              <div className="relative group">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#6A040F] transition-colors pointer-events-none"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder="Minimal 8 karakter"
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

            {/* persetujuan analitik */}
            <label
              htmlFor="analyticsConsent"
              className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-slate-100/70 transition-colors"
            >
              <input
                id="analyticsConsent"
                type="checkbox"
                checked={formData.analyticsConsent}
                onChange={(e) =>
                  setFormData({ ...formData, analyticsConsent: e.target.checked })
                }
                className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#6A040F] cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                Saya bersedia membagikan data teranonimkan untuk membantu meningkatkan akurasi analisis fitur Finora.
              </span>
            </label>

            {/* tombol submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#6A040F] hover:bg-[#52030C] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md shadow-[#6A040F]/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Mendaftarkan akun...
                </>
              ) : (
                <>
                  Daftar Akun
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* tautan login */}
          <div className="pt-4 border-t border-slate-100 text-center text-sm text-slate-500">
            Sudah punya akun Finora?{" "}
            <Link
              href="/login"
              className="text-[#6A040F] font-bold hover:underline"
            >
              Masuk di sini
            </Link>
          </div>
        </div>

        {/* footer mobile */}
        <p className="text-center text-[11px] text-slate-400 lg:text-left">
          Data pribadi Anda aman dan tidak pernah dibagikan tanpa izin eksplisit.
        </p>
      </div>
    </div>
  );
}