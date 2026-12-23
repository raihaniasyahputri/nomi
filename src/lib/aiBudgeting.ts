export interface BudgetAllocation {
  primerMax: number;
  sekunderMax: number;
  tersierMax: number;
  primerPercent: number;
  sekunderPercent: number;
  tersierPercent: number;
  aiNote: string;
}

export interface HealthResult {
  score: number;
  status: string;
  color: string;
}

// Hitung alokasi budget
export function calculateSmartBudget(
  income: number,
  actualExpenses: { primer: number; sekunder: number; tersier: number }
): BudgetAllocation {
  if (income <= 0) {
    return {
      primerMax: 0,
      sekunderMax: 0,
      tersierMax: 0,
      primerPercent: 0,
      sekunderPercent: 0,
      tersierPercent: 0,
      aiNote: "Belum ada pemasukan yang dicatat.",
    };
  }

  let pRatio = 0.5;
  let sRatio = 0.3;
  let tRatio = 0.2;
  let note = "Alokasi berada di tingkat ideal 50-30-20 untuk mahasiswa.";

  if (income < 1500000) {
    pRatio = 0.6;
    sRatio = 0.25;
    tRatio = 0.15;
    note = "Pemasukan terbatas. AI memprioritaskan porsi Primer agar kebutuhan dasar aman.";
  } else if (income >= 3000000) {
    pRatio = 0.45;
    sRatio = 0.35;
    tRatio = 0.2;
    note = "Pemasukan cukup leluasa. Maksimalkan porsi Sekunder untuk tabungan/investasi.";
  }

  if (actualExpenses.tersier > income * tRatio) {
    note += " Terdeteksi pengeluaran hobi/tersier melebihi batas ideal bulan ini.";
  }

  return {
    primerMax: Math.round(income * pRatio),
    sekunderMax: Math.round(income * sRatio),
    tersierMax: Math.round(income * tRatio),
    primerPercent: Math.round(pRatio * 100),
    sekunderPercent: Math.round(sRatio * 100),
    tersierPercent: Math.round(tRatio * 100),
    aiNote: note,
  };
}

// Kelompokkan pola belanja
export function classifySpendingCluster(
  actualExpenses: { primer: number; sekunder: number; tersier: number }
): { label: string; desc: string } {
  const total = actualExpenses.primer + actualExpenses.sekunder + actualExpenses.tersier;
  if (total === 0) return { label: "Belum Terklaster", desc: "Catat pengeluaran dulu" };

  const primerPct = actualExpenses.primer / total;
  const tersierPct = actualExpenses.tersier / total;

  if (tersierPct >= 0.4) {
    return { label: "Gaya Hidup Tinggi", desc: "Didominasi pengeluaran tersier" };
  }
  if (primerPct >= 0.55 && tersierPct <= 0.2) {
    return { label: "Hemat & Terencana", desc: "Fokus pada kebutuhan pokok" };
  }
  return { label: "Belanja Seimbang", desc: "Proporsi kebutuhan cukup ideal" };
}

// Hitung skor kesehatan
export function calculateHealthScore(
  income: number,
  expense: number,
  actualExpenses: { primer: number; sekunder: number; tersier: number },
  tersierMax: number
): HealthResult {
  if (income === 0) {
    return { score: 0, status: "Belum Ada Data", color: "border-slate-400 text-slate-400" };
  }

  let score = 100;
  const totalExp = actualExpenses.primer + actualExpenses.sekunder + actualExpenses.tersier;
  const tersierShare = totalExp > 0 ? actualExpenses.tersier / totalExp : 0;

  if (expense > income) score -= 40;
  if (actualExpenses.primer / income > 0.6) score -= 15;
  if (actualExpenses.tersier > tersierMax) score -= 15;
  if (tersierShare > 0.5) score -= 20;
  if ((income - expense) / income >= 0.2 && tersierShare <= 0.3) {
    score = Math.min(100, score + 10);
  }

  score = Math.max(0, score);

  if (score >= 80) return { score, status: "Sangat Optimal", color: "border-emerald-400 text-emerald-400" };
  if (score >= 60) return { score, status: "Cukup Stabil", color: "border-[#FFBA08] text-[#FFBA08]" };
  if (score >= 40) return { score, status: "Perlu Penyesuaian", color: "border-orange-400 text-orange-400" };
  return { score, status: "Defisit Anggaran", color: "border-rose-500 text-rose-500" };
}

// Format sumbu grafik
export function formatAxisCurrency(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}jt`;
  if (value >= 1000) return `${Math.round(value / 1000)}rb`;
  return `${value}`;
}