import { NextResponse } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { isEmailConfigured, sendDailyReminderEmail } from "@/lib/email";
import {
  createAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getJakartaDateInfo(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  const todayWib = `${year}-${month}-${day}`;

  const weekdayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  }).format(now);
  const dowMap: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 7,
  };
  const dayOfWeek = dowMap[weekdayStr] ?? 1;

  const shiftDate = (iso: string, deltaDays: number) => {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
    return dt.toISOString().slice(0, 10);
  };

  return {
    todayWib,
    yesterdayWib: shiftDate(todayWib, -1),
    dayBeforeYesterdayWib: shiftDate(todayWib, -2),
    dayOfWeek,
  };
}

/**
 * Scheduled daily via vercel.json at 14:00 UTC (21:00 WIB).
 * - Keeps Supabase free-tier database active every night.
 * - Resets weekly Streak Freeze (1/week) every Monday WIB.
 * - Applies Streak Freeze automatically on a single missed day.
 * - Sends daily reminder emails via Resend to users who haven't studied today.
 */
export async function GET(request: Request) {
  const authFailure = verifyCronRequest(request);
  if (authFailure) return authFailure;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SECRET_KEY / NEXT_PUBLIC_SUPABASE_URL belum dikonfigurasi.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = createAdminClient();
    const { todayWib, yesterdayWib, dayBeforeYesterdayWib, dayOfWeek } =
      getJakartaDateInfo();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://bandeight.vercel.app";

    // 1. Weekly Streak Freeze Reset on Monday WIB (dayOfWeek === 1)
    let freezesReset = false;
    if (dayOfWeek === 1) {
      await supabase
        .from("profiles")
        .update({ streak_freezes_left: 1 })
        .lt("streak_freezes_left", 1);
      freezesReset = true;
    }

    // 2. Fetch all profiles (also acts as Supabase Keep-Alive query)
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, email_reminder_enabled, current_streak, streak_freezes_left, last_study_date"
      );

    if (profilesError) {
      return NextResponse.json(
        { error: "Gagal membaca tabel profiles dari Supabase." },
        { status: 500 }
      );
    }

    // 3. Fetch today's default curriculum module title for the email body
    const { data: todayModule } = await supabase
      .from("curriculum_modules")
      .select("title")
      .eq("day_of_week", dayOfWeek)
      .order("phase", { ascending: true })
      .order("month_number", { ascending: true })
      .order("week_number", { ascending: true })
      .limit(1)
      .maybeSingle();

    const defaultModuleTitle =
      todayModule?.title || "Sesi Harian 15 Menit — IELTS Academic Band 8.0";

    const emailEnabled = isEmailConfigured();
    let freezesConsumed = 0;
    let sent = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const user of profiles ?? []) {
      // Auto-apply Streak Freeze if user missed exactly yesterday and has an active streak + freeze left
      if (
        user.last_study_date === dayBeforeYesterdayWib &&
        (user.current_streak ?? 0) > 0 &&
        (user.streak_freezes_left ?? 0) > 0
      ) {
        const { error: freezeErr } = await supabase
          .from("profiles")
          .update({
            streak_freezes_left: Math.max(0, (user.streak_freezes_left ?? 1) - 1),
            last_study_date: yesterdayWib,
          })
          .eq("id", user.id);

        if (!freezeErr) {
          freezesConsumed++;
        }
      }

      // Skip reminder if user already completed today's study session or opted out
      if (
        !user.email_reminder_enabled ||
        !user.email ||
        user.last_study_date === todayWib
      ) {
        skipped++;
        continue;
      }

      if (!emailEnabled) {
        skipped++;
        continue;
      }

      const res = await sendDailyReminderEmail({
        to: user.email,
        fullName: user.full_name,
        moduleTitle: defaultModuleTitle,
        currentStreak: user.current_streak ?? 0,
        siteUrl,
      });

      if (res.ok) {
        sent++;
      } else {
        errors.push(`${user.email}: ${res.error || "failed"}`);
      }
    }

    return NextResponse.json({
      ok: true,
      dateWib: todayWib,
      keptAlive: true,
      freezesReset,
      freezesConsumed,
      emailProviderReady: emailEnabled,
      checked: profiles?.length ?? 0,
      sent,
      skipped,
      errors,
    });
  } catch (err) {
    console.error("[/api/cron/daily-reminder] Error:", err);
    return NextResponse.json(
      { error: "Cron daily-reminder mengalami kegagalan internal." },
      { status: 500 }
    );
  }
}

