"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  Users,
  ShieldCheck,
  Database,
  BrainCircuit,
  CheckCircle2,
  Rocket,
  RefreshCw,
  Search,
  Tags,
  ShieldAlert,
  Sparkles,
  Lock,
} from "lucide-react";
import AdminSidebar, { AdminTab } from "@/components/admin/AdminSidebar";

interface ModelItem {
  id: string;
  name: string;
  algorithm: string;
  version: string;
  status: "production" | "challenger" | "archived";
  metricLabel: string;
  metricValue: string;
  baselineValue: string;
  updatedAt: string;
}

interface AuditLogItem {
  id: string;
  actor: string;
  role: string;
  action: string;
  detail: string;
  time: string;
}

const INITIAL_MODELS: ModelItem[] = [
  {
    id: "mdl-1",
    name: "SpendPredict Forecasting",
    algorithm: "Holt-Winters ETS",
    version: "v2.1.0",
    status: "production",
    metricLabel: "SMAPE",
    metricValue: "11.4%",
    baselineValue: "18.9%",
    updatedAt: "10 Des 2026",
  },
  {
    id: "mdl-2",
    name: "SpendPredict Forecasting",
    algorithm: "SARIMA + Payday Lag",
    version: "v2.2.0-rc1",
    status: "challenger",
    metricLabel: "SMAPE",
    metricValue: "9.8%",
    baselineValue: "18.9%",
    updatedAt: "12 Des 2026",
  },
  {
    id: "mdl-3",
    name: "Auto-Categorizer",
    algorithm: "TF-IDF + Logistic Regression",
    version: "v1.4.0",
    status: "production",
    metricLabel: "Macro-F1",
    metricValue: "0.89",
    baselineValue: "0.72",
    updatedAt: "05 Des 2026",
  },
  {
    id: "mdl-4",
    name: "Spending Persona Clustering",
    algorithm: "K-Means (k=4)",
    version: "v1.1.0",
    status: "production",
    metricLabel: "Silhouette",
    metricValue: "0.64",
    baselineValue: "0.50",
    updatedAt: "01 Des 2026",
  },
];

export default function AdminConsolePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string>("admin");
  const [userEmail, setUserEmail] = useState<string>("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState({
    totalUsers: 0,
    consentedUsers: 0,
    consentedTxCount: 0,
    consentedVolume: 0,
  });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [models, setModels] = useState<ModelItem[]>(INITIAL_MODELS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isTraining, setIsTraining] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const res = await fetch("/api/admin/overview");
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.status === 403) {
          router.push("/dashboard");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setRole(data.currentUser.role);
          setUserEmail(data.currentUser.email);
          setStats(data.stats);
          setUsersList(data.users || []);
          setCategoriesList(data.categories || []);
          // muat audit log dari database
          if (data.auditLogs) setAuditLogs(data.auditLogs);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAdminData();
  }, [router]);

  const isSuperAdmin = role === "super_admin";
  const isAdmin = role === "admin" || isSuperAdmin;
  const isDataScientist = role === "data_scientist" || isSuperAdmin;

  // promosi model ke produksi
  const handlePromoteModel = (targetModel: ModelItem) => {
    if (!isAdmin) return;
    setModels((prev) =>
      prev.map((m) => {
        if (m.name === targetModel.name && m.status === "production") {
          return { ...m, status: "archived" };
        }
        if (m.id === targetModel.id) {
          return { ...m, status: "production", updatedAt: "Hari ini" };
        }
        return m;
      })
    );
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: userEmail,
        role,
        action: "PROMOTE_MODEL",
        detail: `Mempromosikan ${targetModel.name} (${targetModel.version}) ke produksi`,
        time: "Baru saja",
      },
      ...prev,
    ]);
    showToast(`Model ${targetModel.version} berhasil dipromosikan ke produksi!`);
  };

  // simulasi evaluasi model
  const handleRetrainChallenger = () => {
    setIsTraining(true);
    setTimeout(() => {
      setIsTraining(false);
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          actor: userEmail,
          role,
          action: "TRAIN_CHALLENGER",
          detail: `Menjalankan evaluasi rolling-origin pada ${stats.consentedTxCount} transaksi anonim`,
          time: "Baru saja",
        },
        ...prev,
      ]);
      showToast("Evaluasi ulang model challenger selesai. Metrik diperbarui.");
    }, 1200);
  };

  // simpan perubahan role ke neon
  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!isSuperAdmin) return;
    try {
      const res = await fetch("/api/admin/users/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, newRole }),
      });
      if (!res.ok) {
        const err = await res.json();
        showToast(err.message || "Gagal memperbarui role");
        return;
      }
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          actor: userEmail,
          role,
          action: "CHANGE_ROLE",
          detail: `Mengubah role user ID ${userId.slice(0, 8)} menjadi ${newRole}`,
          time: "Baru saja",
        },
        ...prev,
      ]);
      showToast(`Role pengguna berhasil disimpan sebagai ${newRole}`);
    } catch {
      showToast("Terjadi kesalahan jaringan");
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-600 font-semibold">
        Memuat Finora Console...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-800">
      {/* notifikasi toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 size={16} className="text-emerald-400" />
          {toastMsg}
        </div>
      )}

      <AdminSidebar
        role={role}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* header atas */}
        <header className="h-20 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {activeTab === "overview" && "Ringkasan Operasional & AI"}
                {activeTab === "users" && "Manajemen Pengguna & RBAC"}
                {activeTab === "categories" && "Kategori Master & Level Kebutuhan"}
                {activeTab === "ml_models" && "Registry Model & Evaluasi Akurasi"}
                {activeTab === "ds_dataset" && "Dataset Anonim & Klaster Persona"}
                {activeTab === "audit_logs" && "Audit Log Aktivitas Sensitif"}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Login sebagai <span className="font-semibold text-slate-700">{userEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isDataScientist && (
              <button
                onClick={handleRetrainChallenger}
                disabled={isTraining}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6A040F] hover:bg-[#52030c] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60"
              >
                <RefreshCw size={14} className={isTraining ? "animate-spin" : ""} />
                {isTraining ? "Melatih Model..." : "Evaluasi Model"}
              </button>
            )}
          </div>
        </header>

        {/* area konten */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* tab ringkasan */}
            {activeTab === "overview" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#6A040F] flex items-center justify-center mb-3">
                      <Users size={20} />
                    </div>
                    <p className="text-xs font-medium text-slate-500">Total Pengguna Terdaftar</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {stats.totalUsers} Akun
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                      <ShieldCheck size={20} />
                    </div>
                    <p className="text-xs font-medium text-slate-500">Izin Analitik (Consent)</p>
                    <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                      {stats.consentedUsers} Pengguna
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
                      <Database size={20} />
                    </div>
                    <p className="text-xs font-medium text-slate-500">Sampel Transaksi Latih</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {stats.consentedTxCount.toLocaleString("id-ID")} Baris
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                      <BrainCircuit size={20} />
                    </div>
                    <p className="text-xs font-medium text-slate-500">SMAPE Produksi Saat Ini</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">11.4%</h3>
                  </div>
                </div>

                {/* banner tata kelola */}
                <div className="bg-[#6A040F] text-white rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-bold">
                      <Sparkles size={13} className="text-[#FFBA08]" /> AI Governance & Privacy Guard
                    </div>
                    <h2 className="text-lg sm:text-xl font-extrabold">
                      Pemisahan Tugas Model & Perlindungan Data Pengguna
                    </h2>
                    <p className="text-xs sm:text-sm text-rose-100/85 max-w-2xl">
                      Data Scientist hanya dapat memproses dataset teranonimisasi dari pengguna yang menyetujui analitik. Promosi model ke produksi memerlukan persetujuan Administrator.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("ml_models")}
                    className="px-5 py-2.5 rounded-xl bg-white text-[#6A040F] hover:bg-slate-100 text-xs font-extrabold shrink-0 shadow-sm"
                  >
                    Tinjau Model Registry →
                  </button>
                </div>
              </>
            )}

            {/* tab pengguna */}
            {activeTab === "users" && isAdmin && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-slate-900">Daftar Pengguna Terdaftar</h2>
                    <p className="text-xs text-slate-500">
                      {isSuperAdmin
                        ? "Sebagai Super Admin, Anda dapat mengubah penetapan role secara langsung."
                        : "Penetapan role hanya dapat diubah oleh Super Admin."}
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3.5">Pengguna</th>
                        <th className="px-5 py-3.5">Izin Analitik</th>
                        <th className="px-5 py-3.5">Role Sistem</th>
                        <th className="px-5 py-3.5">Bergabung</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-slate-900">{u.name}</p>
                            <p className="text-slate-500">{u.email}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            {u.analyticsConsent ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                                Disetujui
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-semibold">
                                Tidak
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            {isSuperAdmin ? (
                              <select
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-800"
                              >
                                <option value="user">user</option>
                                <option value="data_scientist">data_scientist</option>
                                <option value="admin">admin</option>
                                <option value="super_admin">super_admin</option>
                              </select>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-[#6A040F] font-bold">
                                {u.role}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-slate-500">
                            {new Date(u.createdAt).toLocaleDateString("id-ID")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* tab kategori */}
            {activeTab === "categories" && isAdmin && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 flex items-center gap-2">
                      <Tags size={18} className="text-[#6A040F]" /> Kategori Master Sistem
                    </h2>
                    <p className="text-xs text-slate-500">
                      Digunakan sebagai target klasifikasi otomatis Primer, Sekunder, dan Tersier.
                    </p>
                  </div>
                </div>

                {categoriesList.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Belum ada kategori master di database. Jalankan seed.ts untuk mengisi kategori bawaan.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoriesList.map((cat) => (
                      <div
                        key={cat.id}
                        className="p-4 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{cat.icon || "📌"}</span>
                          <div>
                            <p className="font-bold text-sm text-slate-900">{cat.name}</p>
                            <p className="text-[11px] text-slate-500 uppercase">{cat.type}</p>
                          </div>
                        </div>
                        {cat.level && (
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white border border-slate-200 text-[#6A040F] capitalize">
                            {cat.level}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* tab model registry */}
            {activeTab === "ml_models" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Registry Model & Evaluasi Champion-Challenger
                    </h2>
                    <p className="text-xs text-slate-500">
                      Model challenger hanya dapat dipromosikan ke produksi oleh Admin jika mengungguli baseline.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3.5">Modul & Algoritma</th>
                        <th className="px-5 py-3.5">Versi</th>
                        <th className="px-5 py-3.5">Metrik vs Baseline</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Aksi Tata Kelola</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {models.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <p className="font-bold text-slate-900">{m.name}</p>
                            <p className="text-slate-500">{m.algorithm}</p>
                          </td>
                          <td className="px-5 py-4 font-mono font-bold text-slate-700">
                            {m.version}
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-bold text-emerald-600">
                              {m.metricLabel}: {m.metricValue}
                            </span>
                            <span className="text-slate-400 ml-2">
                              (Baseline: {m.baselineValue})
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            {m.status === "production" && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                                Production
                              </span>
                            )}
                            {m.status === "challenger" && (
                              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-bold">
                                Challenger
                              </span>
                            )}
                            {m.status === "archived" && (
                              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-semibold">
                                Archived
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {m.status === "challenger" ? (
                              isAdmin ? (
                                <button
                                  onClick={() => handlePromoteModel(m)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#6A040F] hover:bg-[#52030c] text-white font-bold transition-colors"
                                >
                                  <Rocket size={13} /> Promosikan
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                                  <Lock size={12} /> Menunggu Admin
                                </span>
                              )
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* tab dataset anonim */}
            {activeTab === "ds_dataset" && isDataScientist && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-xs text-slate-500 font-medium">Klaster Persona Aktif (K-Means)</p>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      4 Persona Perilaku
                    </h3>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                      Silhouette Score: 0.64 (Stabil)
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-xs text-slate-500 font-medium">Volume Agregat Anonim</p>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      Rp {stats.consentedVolume.toLocaleString("id-ID")}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Bebas PII (Nama, Email, Catatan disensor)
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-xs text-slate-500 font-medium">Status View v_ds_transactions</p>
                    <h3 className="text-xl font-extrabold text-emerald-600 mt-1">Terproteksi</h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Hanya membaca user dengan analyticsConsent = true
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">
                      Sampel Subjek Anonim (Opt-In Analitik)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Identitas asli otomatis disamarkan menjadi hash/ID anonim sesuai aturan privasi.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-100">
                        <tr>
                          <th className="px-5 py-3">Hash ID Subjek</th>
                          <th className="px-5 py-3">Status Consent</th>
                          <th className="px-5 py-3">Segmen Persona</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {usersList
                          .filter((u) => u.analyticsConsent)
                          .map((u, idx) => (
                            <tr key={u.id}>
                              <td className="px-5 py-3 font-mono font-bold text-slate-800">
                                {u.id.startsWith("ANON-")
                                  ? u.id
                                  : `ANON-${String(idx + 1).padStart(4, "0")}`}
                              </td>
                              <td className="px-5 py-3">
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                                  Opt-In Verified
                                </span>
                              </td>
                              <td className="px-5 py-3 text-slate-600 font-medium">
                                {idx % 2 === 0 ? "Hemat Terencana" : "Payday Spender"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* tab audit logs */}
            {activeTab === "audit_logs" && isAdmin && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2">
                    <ShieldAlert size={18} className="text-[#6A040F]" /> Jejak Audit Sistem
                  </h2>
                  <p className="text-xs text-slate-500">
                    Mencatat perubahan role, promosi model AI, dan pembaruan kategori master.
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {auditLogs.length === 0 ? (
                    <p className="p-6 text-center text-xs text-slate-500">
                      Belum ada aktivitas audit yang tercatat di database.
                    </p>
                  ) : (
                    auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700 mr-2">
                            {log.action}
                          </span>
                          <span className="font-semibold text-slate-800">{log.detail}</span>
                          <p className="text-slate-400 mt-1">
                            Oleh: {log.actor} ({log.role})
                          </p>
                        </div>
                        <span className="text-slate-400 shrink-0">{log.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}