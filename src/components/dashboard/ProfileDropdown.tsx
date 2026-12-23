"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Settings, LogOut } from "lucide-react";

interface ProfileDropdownProps {
  name?: string;
  roleLabel?: string;
}

export default function ProfileDropdown({
  name = "Teman Finora",
  roleLabel = "Pengguna Finora",
}: ProfileDropdownProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // ambil inisial nama
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // tutup saat klik luar
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("LOGOUT ERROR:", err);
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-50 transition-colors"
      >
        <div className="w-9 h-9 rounded-full bg-[#6A040F] text-white font-bold text-xs flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="text-left hidden sm:block">
          <p className="text-xs font-bold text-slate-900 leading-tight">{name}</p>
          <p className="text-[11px] text-slate-500 leading-tight">{roleLabel}</p>
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-slate-100 shadow-lg py-1.5 z-50">
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Settings size={15} className="text-slate-500" />
            Pengaturan
          </Link>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={handleLogout}
            disabled={loading}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
          >
            <LogOut size={15} />
            {loading ? "Keluar..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}