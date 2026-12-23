import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json(
    { message: "logout berhasil" },
    { status: 200 }
  );

  // hapus cookie sesi
  response.cookies.set({
    name: "finora_session",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return response;
}