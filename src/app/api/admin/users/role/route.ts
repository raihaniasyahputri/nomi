import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db/index";
import { userRoles, roles, auditLogs } from "@/db/schema";
import { verifyJWT } from "@/lib/auth";

export async function PATCH(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("finora_session")?.value;
    if (!token) return NextResponse.json({ message: "Sesi tidak ditemukan" }, { status: 401 });

    const payload = await verifyJWT(token);
    if (!payload || payload.role !== "super_admin") {
      return NextResponse.json({ message: "Hanya Super Admin yang dapat mengubah role" }, { status: 403 });
    }

    const { userId, newRole } = await req.json();
    if (!userId || !newRole) {
      return NextResponse.json({ message: "Data tidak lengkap" }, { status: 400 });
    }

    const [roleRecord] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, newRole))
      .limit(1);

    if (!roleRecord) {
      return NextResponse.json({ message: "Role tidak ditemukan" }, { status: 404 });
    }

    // perbarui role pengguna
    await db.delete(userRoles).where(eq(userRoles.userId, userId));
    await db.insert(userRoles).values({
      userId,
      roleId: roleRecord.id,
    });

    // catat ke audit log
    await db.insert(auditLogs).values({
      actorEmail: payload.email as string,
      actorRole: payload.role as string,
      action: "CHANGE_ROLE",
      detail: `Mengubah role user ID ${userId.slice(0, 8)} menjadi ${newRole}`,
    });

    return NextResponse.json({ message: "Role berhasil diperbarui" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}