import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db/index";
import { users, userRoles, roles } from "@/db/schema";
import { verifyPassword, signJWT } from "@/lib/auth";

// skema validasi login
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("format email tidak valid"),
  password: z.string().min(1, "kata sandi wajib diisi"),
});

// prioritas peran tertinggi
const ROLE_PRIORITY: Record<string, number> = {
  super_admin: 4,
  admin: 3,
  data_scientist: 2,
  user: 1,
};

function getPrimaryRole(roleNames: string[]): string {
  if (roleNames.length === 0) return "user";
  return [...roleNames].sort(
    (a, b) => (ROLE_PRIORITY[b] || 0) - (ROLE_PRIORITY[a] || 0)
  )[0];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // query user dan peran sekaligus
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
        roleName: roles.name,
      })
      .from(users)
      .leftJoin(userRoles, eq(users.id, userRoles.userId))
      .leftJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(users.email, email));

    if (rows.length === 0) {
      return NextResponse.json(
        { message: "email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const user = rows[0];

    // verifikasi kata sandi
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { message: "email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const roleNames = rows.map((r) => r.roleName).filter(Boolean) as string[];
    const primaryRole = getPrimaryRole(roleNames);
    const redirectTo = primaryRole === "user" ? "/dashboard" : "/admin";

    // buat token jwt
    const token = await signJWT({
      userId: user.id,
      email: user.email,
      role: primaryRole,
    });

    const response = NextResponse.json(
      {
        message: "login berhasil",
        redirectTo,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: primaryRole,
          roles: roleNames.length > 0 ? roleNames : ["user"],
        },
      },
      { status: 200 }
    );

    // simpan cookie sesi
    response.cookies.set({
      name: "finora_session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      { message: "terjadi kesalahan server" },
      { status: 500 }
    );
  }
}