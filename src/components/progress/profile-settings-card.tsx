"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  Save,
  User,
} from "lucide-react";
import { signOutAction } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

interface ProfileSettingsCardProps {
  userEmail: string | null;
  initialFullName: string;
  initialReminderEnabled: boolean;
  reminderTime: string;
  targetBand: number;
}

export function ProfileSettingsCard({
  userEmail,
  initialFullName,
  initialReminderEnabled,
  reminderTime,
  targetBand,
}: ProfileSettingsCardProps) {
  const [fullName, setFullName] = useState(initialFullName);
  const [reminderEnabled, setReminderEnabled] = useState(
    initialReminderEnabled
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function saveProfile(nextName: string, nextReminder: boolean) {
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: nextName,
          email_reminder_enabled: nextReminder,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        persisted?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan pengaturan profil.");
        return;
      }

      setSavedMsg(
        data.persisted
          ? "Pengaturan profil berhasil disimpan."
          : "Pengaturan diperbarui (mode pratinjau lokal)."
      );
    } catch {
      setErrorMsg("Koneksi gagal saat menyimpan pengaturan profil.");
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void saveProfile(fullName, reminderEnabled);
  }

  function handleToggleReminder() {
    const nextVal = !reminderEnabled;
    setReminderEnabled(nextVal);
    void saveProfile(fullName, nextVal);
  }

  return (
    <section
      aria-label="Pengaturan Profil dan Pengingat Email"
      className="mt-6 rounded-xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
            <User className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
            <span>Pengaturan Profil</span>
          </div>
          <h2 className="mt-1">Akun & Pengingat 21.00 WIB</h2>
          <p className="mt-0.5 text-[13px] text-ink-secondary">
            {userEmail ? (
              <>
                {userEmail} · Target{" "}
                <span className="font-mono tabular-nums text-ink-primary">
                  Band {targetBand.toFixed(1)}
                </span>
              </>
            ) : (
              "Masuk untuk menyinkronkan pengaturan profil dan email pengingat otomatis."
            )}
          </p>
        </div>

        {userEmail ? (
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>Keluar</span>
            </button>
          </form>
        ) : (
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-4 text-[13px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} />
            <span>Masuk / Daftar</span>
          </Link>
        )}
      </div>

      {/* Name Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="profile-full-name"
            className="mb-1.5 block text-[13px] font-medium text-ink-primary"
          >
            Nama Tampilan
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="profile-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama panggilan atau lengkap"
              disabled={saving}
              className="min-h-[44px] flex-1 rounded-lg border border-border-subtle bg-canvas px-3.5 text-[14.5px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Save className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>Simpan Nama</span>
            </button>
          </div>
        </div>

        {/* Email Reminder 21.00 WIB Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-lg border border-border-subtle bg-canvas p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[14px] font-medium text-ink-primary">
              <Bell
                className="h-4 w-4 shrink-0 text-accent-primary"
                strokeWidth={1.75}
              />
              <span>Email Pengingat Harian ({reminderTime} WIB)</span>
            </div>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Kirim pengingat otomatis via Resend jika kamu belum menyelesaikan
              sesi 15 menit hari ini, plus Rapor Mingguan tiap Minggu 21.30 WIB.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reminderEnabled}
            aria-label="Aktifkan atau nonaktifkan email pengingat jam 21.00 WIB"
            disabled={saving}
            onClick={handleToggleReminder}
            className="inline-flex min-h-[44px] min-w-[56px] shrink-0 items-center justify-center cursor-pointer disabled:opacity-60"
          >
            <span
              className={cn(
                "relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-150 ease-out",
                reminderEnabled
                  ? "border-accent-primary bg-accent-primary"
                  : "border-border-subtle bg-subtle"
              )}
            >
              <span
                className={cn(
                  "inline-block h-5 w-5 rounded-full bg-surface transition-transform duration-150 ease-out",
                  reminderEnabled ? "translate-x-6" : "translate-x-1"
                )}
              />
            </span>
          </button>
        </div>

        {savedMsg && (
          <p
            role="status"
            className="flex items-center gap-1.5 text-[13px] text-accent-primary"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{savedMsg}</span>
          </p>
        )}

        {errorMsg && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-[13px] text-status-error"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{errorMsg}</span>
          </p>
        )}
      </form>
    </section>
  );
}

