import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db/index";
import { users, userRoles, roles, categories, transactions, auditLogs } from "@/db/schema";
import { verifyJWT } from "@/lib/auth";
import { eq, sql, desc } from "drizzle-orm";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("finora_session")?.value;
    if (!token) {
      return NextResponse.json({ message: "Sesi tidak ditemukan" }, { status: 401 });
    }

    const payload = await verifyJWT(token);
    const role = (payload?.role as string) || "user";

    if (!payload || role === "user") {
      return NextResponse.json({ message: "Akses ditolak" }, { status: 403 });
    }

    // ambil data pengguna
    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        analyticsConsent: users.analyticsConsent,
        createdAt: users.createdAt,
        role: roles.name,
      })
      .from(users)
      .leftJoin(userRoles, eq(users.id, userRoles.userId))
      .leftJoin(roles, eq(userRoles.roleId, roles.id));

    // ambil kategori master
    const masterCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.isMaster, true));

    // ambil audit log terbaru
    const recentLogs =
      role === "data_scientist"
        ? []
        : await db
            .select()
            .from(auditLogs)
            .orderBy(desc(auditLogs.createdAt))
            .limit(20);

    // statistik agregat anonim
    const consentedUsers = allUsers.filter((u) => u.analyticsConsent);
    const [txSummary] = await db
      .select({
        totalTx: sql<number>`count(*)`,
        totalVolume: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .innerJoin(users, eq(transactions.userId, users.id))
      .where(eq(users.analyticsConsent, true));

    return NextResponse.json({
      currentUser: {
        email: payload.email,
        role,
      },
      stats: {
        totalUsers: allUsers.length,
        consentedUsers: consentedUsers.length,
        consentedTxCount: Number(txSummary?.totalTx || 0),
        consentedVolume: parseFloat(txSummary?.totalVolume || "0"),
      },
      users:
        role === "data_scientist"
          ? consentedUsers.map((u, i) => ({
              id: `ANON-${String(i + 1).padStart(4, "0")}`,
              name: `User Anonim #${i + 1}`,
              email: "hidden@privacy.finora",
              role: u.role || "user",
              analyticsConsent: true,
              createdAt: u.createdAt,
            }))
          : allUsers.map((u) => ({
              ...u,
              role: u.role || "user",
            })),
      categories: masterCategories,
      auditLogs: recentLogs.map((log) => ({
        id: log.id,
        actor: log.actorEmail,
        role: log.actorRole,
        action: log.action,
        detail: log.detail,
        time: new Date(log.createdAt).toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}