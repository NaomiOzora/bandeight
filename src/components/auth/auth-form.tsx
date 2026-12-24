"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createClient } from "@/lib/supabase/client";

interface AuthFormProps {
  mode: "login" | "register";
  nextPath?: string;
  initialError?: string | null;
  supabaseConfigured: boolean;
}

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed:
    "Sesi autentikasi tidak dapat diselesaikan. Silakan coba masuk kembali.",
  email_verify_failed:
    "Tautan verifikasi email tidak valid atau sudah kedaluwarsa.",
  supabase_unconfigured:
    "Konfigurasi Supabase belum diisi pada file .env.local.",
};

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email kamu belum diverifikasi. Silakan buka tautan konfirmasi di kotak masuk.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
  }
  if (lower.includes("password should be at least")) {
    return "Kata sandi minimal terdiri dari 8 karakter.";
  }
  return message;
}

export function AuthForm({
  mode,
  nextPath = "/belajar",
  initialError = null,
  supabaseConfigured,
}: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ? (ERROR_MESSAGES[initialError] ?? initialError) : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const safeNext =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/belajar";

  async function handleEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!supabaseConfigured) {
      setErrorMessage(
        "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Mohon lengkapi email dan kata sandi.");
      return;
    }

    if (isRegister && password.length < 8) {
      setErrorMessage("Kata sandi minimal 8 karakter agar akun tetap aman.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      if (isRegister) {
        const origin = window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
            data: {
              full_name: fullName.trim() || undefined,
            },
          },
        });

        if (error) {
          setErrorMessage(mapSupabaseAuthError(error.message));
          return;
        }

        if (data.session) {
          router.push(safeNext);
          router.refresh();
          return;
        }

        setSuccessMessage(
          "Akun berhasil dibuat. Periksa kotak masuk email kamu untuk mengonfirmasi alamat email sebelum masuk."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          setErrorMessage(mapSupabaseAuthError(error.message));
          return;
        }

        router.push(safeNext);
        router.refresh();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat menghubungi layanan autentikasi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!supabaseConfigured) {
      setErrorMessage(
        "Supabase belum dikonfigurasi. Lengkapi .env.local terlebih dahulu untuk memakai Google OAuth."
      );
      return;
    }

    setOauthLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });

      if (error) {
        setErrorMessage(mapSupabaseAuthError(error.message));
        setOauthLoading(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Gagal memulai autentikasi Google."
      );
      setOauthLoading(false);
    }
  }

  const busy = submitting || oauthLoading;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink-primary">
      {/* Minimal Top Bar */}
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 md:px-8">
        <Link
          href="/belajar"
          className="flex min-h-[44px] items-center gap-2.5 text-ink-primary"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent-primary font-serif text-[15px] font-medium text-canvas">
            B8
          </span>
          <span className="font-serif text-[19px] font-medium tracking-tight">
            BandEight
          </span>
        </Link>

        <ThemeToggle variant="icon" />
      </header>

      {/* Centered Editorial Auth Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px]">
          <div className="rounded-xl border border-border-subtle bg-surface p-6 md:p-7">
            <p className="font-mono text-[12px] tracking-wide text-accent-primary uppercase">
              IELTS Academic · Band 8.0
            </p>
            <h1 className="mt-2">
              {isRegister ? "Mulai Perjalanan 2 Tahun" : "Masuk ke Ruang Belajar"}
            </h1>
            <p className="mt-1.5 text-[14px] text-ink-secondary">
              {isRegister
                ? "Simpan progres sesi 15 menit, streak harian, dan Error Log pribadimu."
                : "Lanjutkan sesi harian dan pantau perkembangan grammar serta skor Band."}
            </p>

            {/* Notice if Supabase env vars are not yet configured */}
            {!supabaseConfigured && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-border-subtle bg-subtle p-3.5 text-[13px] text-ink-secondary"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-warning"
                  strokeWidth={1.75}
                />
                <span>
                  Mode pratinjau: salin <code className="font-mono">.env.example</code>{" "}
                  menjadi <code className="font-mono">.env.local</code> lalu isi
                  URL dan Publishable Key Supabase untuk mengaktifkan login.
                </span>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-status-error/40 bg-subtle p-3.5 text-[13px] text-status-error"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Alert */}
            {successMessage && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-accent-primary/30 bg-accent-soft p-3.5 text-[13px] text-accent-primary"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Google OAuth */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-border-subtle bg-canvas px-4 text-[14px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {oauthLoading ? (
                <Loader2
                  className="h-4 w-4 animate-spin text-ink-secondary"
                  strokeWidth={1.75}
                />
              ) : (
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.71 4.35-5.27 4.35-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.44l2.53-2.44C16.79 4.18 14.69 3.25 12.17 3.25c-5.15 0-9.32 4.17-9.32 9.31s4.17 9.31 9.32 9.31c5.38 0 8.95-3.78 8.95-9.1 0-.61-.07-1.08-.15-1.67Z"
                  />
                </svg>
              )}
              <span>Lanjutkan dengan Google</span>
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border-subtle" />
              <span className="text-[12px] text-ink-secondary">
                atau dengan email
              </span>
              <div className="h-px flex-1 bg-border-subtle" />
            </div>

            {/* Email / Password Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
              {isRegister && (
                <div>
                  <label
                    htmlFor="full_name"
                    className="mb-1.5 block text-[13px] font-medium text-ink-primary"
                  >
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                    <input
                      id="full_name"
                      name="full_name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama panggilan atau lengkap"
                      disabled={busy}
                      className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas py-2.5 pr-3.5 pl-10 text-[15px] text-ink-primary placeholder:text-ink-secondary/70 transition-colors duration-150 ease-out focus:border-accent-primary focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[13px] font-medium text-ink-primary"
                >
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    disabled={busy}
                    className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas py-2.5 pr-3.5 pl-10 text-[15px] text-ink-primary placeholder:text-ink-secondary/70 transition-colors duration-150 ease-out focus:border-accent-primary focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[13px] font-medium text-ink-primary"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={isRegister ? 8 : undefined}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isRegister ? "Minimal 8 karakter" : "Masukkan kata sandi"
                    }
                    disabled={busy}
                    className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas py-2.5 pr-11 pl-10 text-[15px] text-ink-primary placeholder:text-ink-secondary/70 transition-colors duration-150 ease-out focus:border-accent-primary focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute top-1/2 right-1 inline-flex h-[40px] w-[40px] -translate-y-1/2 items-center justify-center rounded-md text-ink-secondary transition-colors duration-150 ease-out hover:text-ink-primary cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent-primary px-4 text-[14px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                )}
                <span>{isRegister ? "Buat Akun" : "Masuk"}</span>
              </button>
            </form>

            {/* Footer Link */}
            <p className="mt-6 border-t border-border-subtle pt-4 text-center text-[13px] text-ink-secondary">
              {isRegister ? (
                <>
                  Sudah punya akun?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-accent-primary underline-offset-4 hover:underline"
                  >
                    Masuk di sini
                  </Link>
                </>
              ) : (
                <>
                  Belum punya akun?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-accent-primary underline-offset-4 hover:underline"
                  >
                    Daftar gratis
                  </Link>
                </>
              )}
            </p>
          </div>

          <p className="mt-4 text-center text-[12px] text-ink-secondary">
            Data belajarmu terisolasi per akun dengan Row Level Security.
          </p>
        </div>
      </main>
    </div>
  );
}

