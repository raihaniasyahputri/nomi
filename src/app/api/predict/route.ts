import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "../../../db/index";
import { transactions } from "../../../db/schema";
import { verifyJWT } from "../../../lib/auth";
import { sql } from "drizzle-orm";
import { classifySpendingCluster } from "../../../lib/aiBudgeting";

// Ambil prediksi pengeluaran
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("finora_session")?.value;

    if (!token) {
      return NextResponse.json({ message: "Sesi tidak ditemukan" }, { status: 401 });
    }

    const payload = await verifyJWT(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ message: "Sesi tidak valid" }, { status: 401 });
    }

    const userExpenses = await db
      .select()
      .from(transactions)
      .where(
        sql`${transactions.userId} = ${payload.userId as string} AND ${transactions.type} = 'expense'`
      );

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentDay = now.getDate() || 1;
    const daysInNextMonth = new Date(currentYear, currentMonth + 2, 0).getDate();

    let totalExpenseThisMonth = 0;
    const actualExpenses = { primer: 0, sekunder: 0, tersier: 0 };

    userExpenses.forEach((t) => {
      const txDate = new Date(t.createdAt);
      if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) {
        const amt = parseFloat(t.amount);
        totalExpenseThisMonth += amt;

        const noteLower = (t.notes || "").toLowerCase();
        if (noteLower.includes("makan") || noteLower.includes("kos") || noteLower.includes("ukt")) {
          actualExpenses.primer += amt;
        } else if (noteLower.includes("kuota") || noteLower.includes("buku") || noteLower.includes("sewa")) {
          actualExpenses.sekunder += amt;
        } else {
          actualExpenses.tersier += amt;
        }
      }
    });

    const dailyRate = totalExpenseThisMonth / currentDay;
    const predictedNextMonth = Math.round(dailyRate * daysInNextMonth);
    const cluster = classifySpendingCluster(actualExpenses);

    return NextResponse.json({
      method: "Baseline Laju Harian",
      statusLabel: "Data Terbatas (< 1 Bulan)",
      totalExpenseThisMonth,
      dailyRate,
      predictedNextMonth,
      currentDay,
      daysInNextMonth,
      clusterLabel: cluster.label,
      clusterDesc: cluster.desc,
      hasRange: false,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: "Gagal menghitung prediksi", error: error.message },
      { status: 500 }
    );
  }
}