import { config } from "dotenv";
import { resolve } from "path";

// muat env local
config({ path: resolve(process.cwd(), ".env.local") });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, and } from "drizzle-orm";
import * as schema from "./schema";
import { hashPassword } from "../lib/auth";

// koneksi database
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const DEFAULT_ROLES = [
  { name: "user", description: "Pengguna reguler pencatat keuangan" },
  { name: "data_scientist", description: "Akses dataset anonim dan evaluasi model ML" },
  { name: "admin", description: "Pengelola akun, kategori, dan operasional" },
  { name: "super_admin", description: "Akses penuh sistem dan manajemen admin" },
];

const DEFAULT_CATEGORIES: (typeof schema.categories.$inferInsert)[] = [
  { name: "Makanan & Minuman Pokok", type: "expense", level: "primer", icon: "utensils", isMaster: true },
  { name: "Sewa Kos / Tempat Tinggal", type: "expense", level: "primer", icon: "home", isMaster: true },
  { name: "Listrik & Air", type: "expense", level: "primer", icon: "zap", isMaster: true },
  { name: "Biaya Kuliah & UKT", type: "expense", level: "primer", icon: "graduation-cap", isMaster: true },
  { name: "Transportasi Harian", type: "expense", level: "primer", icon: "bus", isMaster: true },
  { name: "Kesehatan & Obat", type: "expense", level: "primer", icon: "heart-pulse", isMaster: true },
  { name: "Internet & Kuota Data", type: "expense", level: "sekunder", icon: "wifi", isMaster: true },
  { name: "Buku & Alat Tulis", type: "expense", level: "sekunder", icon: "book-open", isMaster: true },
  { name: "Belanja Bulanan", type: "expense", level: "sekunder", icon: "shopping-bag", isMaster: true },
  { name: "Pakaian & Perawatan", type: "expense", level: "sekunder", icon: "shirt", isMaster: true },
  { name: "Hiburan & Nongkrong", type: "expense", level: "tersier", icon: "coffee", isMaster: true },
  { name: "Langganan Digital", type: "expense", level: "tersier", icon: "film", isMaster: true },
  { name: "Hobi & Game", type: "expense", level: "tersier", icon: "gamepad-2", isMaster: true },
  { name: "Uang Saku Orang Tua", type: "income", level: null, icon: "hand-coins", isMaster: true },
  { name: "Gaji / Part-Time", type: "income", level: null, icon: "briefcase", isMaster: true },
  { name: "Beasiswa", type: "income", level: null, icon: "award", isMaster: true },
  { name: "Freelance", type: "income", level: null, icon: "laptop", isMaster: true },
];

const STAFF_ACCOUNTS = [
  { name: "Super Admin Finora", email: "superadmin@finora.id", roleName: "super_admin" },
  { name: "Admin Finora", email: "admin@finora.id", roleName: "admin" },
  { name: "Data Scientist Finora", email: "ds@finora.id", roleName: "data_scientist" },
];

async function upsertRoles() {
  for (const role of DEFAULT_ROLES) {
    await db.insert(schema.roles).values(role).onConflictDoNothing();
  }
}

async function upsertCategories() {
  for (const category of DEFAULT_CATEGORIES) {
    await db.insert(schema.categories).values(category).onConflictDoNothing();
  }
}

async function upsertStaffAccounts() {
  const passwordHash = await hashPassword("Finora123!");

  for (const acc of STAFF_ACCOUNTS) {
    let [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, acc.email))
      .limit(1);

    if (!user) {
      // buat akun baru
      [user] = await db
        .insert(schema.users)
        .values({
          name: acc.name,
          email: acc.email,
          passwordHash,
          analyticsConsent: true,
        })
        .returning();

      // buat dompet utama
      await db.insert(schema.wallets).values({
        userId: user.id,
        name: "Dompet Utama",
        balance: "0",
      });
    } else {
      // sinkronkan ulang password
      await db
        .update(schema.users)
        .set({ passwordHash })
        .where(eq(schema.users.id, user.id));
    }

    const [roleRecord] = await db
      .select()
      .from(schema.roles)
      .where(eq(schema.roles.name, acc.roleName))
      .limit(1);

    if (!roleRecord) continue;

    const [existingLink] = await db
      .select()
      .from(schema.userRoles)
      .where(
        and(
          eq(schema.userRoles.userId, user.id),
          eq(schema.userRoles.roleId, roleRecord.id)
        )
      )
      .limit(1);

    if (!existingLink) {
      // kaitkan peran staf
      await db.insert(schema.userRoles).values({
        userId: user.id,
        roleId: roleRecord.id,
      });
    }
  }
}

async function main() {
  console.log("menanam data awal...");
  await upsertRoles();
  await upsertCategories();
  await upsertStaffAccounts();
  console.log("seed data selesai!");
  process.exit(0);
}

main().catch((err) => {
  console.error("gagal seed data:", err);
  process.exit(1);
});