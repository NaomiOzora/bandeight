import { NextResponse } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { isEmailConfigured, sendWeeklyReportEmail } from "@/lib/email";
import {
  GEMINI_PRO_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import {
  createAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getJakartaWeekRange(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");

  const weekEndDt = new Date(Date.UTC(year, month - 1, day));
  const weekStartDt = new Date(Date.UTC(year, month - 1, day - 6));

  return {
    weekStart: weekStartDt.toISOString().slice(0, 10),
    weekEnd: weekEndDt.toISOString().slice(0, 10),
    sinceIso: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

/**
 * Scheduled every Sunday via vercel.json at 14:30 UTC (21:30 WIB).
 * Uses Gemini 2.5 Pro to synthesize each user's 7-day learning report,
 * stores it in public.weekly_reports, and emails it via Resend.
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
    const { weekStart, weekEnd, sinceIso } = getJakartaWeekRange();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://bandeight.vercel.app";

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, email_reminder_enabled, current_streak, target_band"
      );

    if (profilesError) {
      return NextResponse.json(
        { error: "Gagal mengambil data profil pengguna." },
        { status: 500 }
      );
    }

    const geminiReady = isGeminiConfigured();
    const emailReady = isEmailConfigured();
    const ai = geminiReady ? getGeminiClient() : null;

    let saved = 0;
    let emailed = 0;
    const errors: string[] = [];

    for (const user of profiles ?? []) {
      const [sessionsRes, quizzesRes, errorLogsRes] = await Promise.all([
        supabase
          .from("study_sessions")
          .select("duration_seconds, status")
          .eq("user_id", user.id)
          .gte("started_at", sinceIso),
        supabase
          .from("quiz_attempts")
          .select("module_id, score, total_questions, created_at, details_json")
          .eq("user_id", user.id)
          .gte("created_at", sinceIso)
          .order("created_at", { ascending: true }),
        supabase
          .from("error_logs")
          .select("category, original_sentence, corrected_sentence")
          .eq("user_id", user.id)
          .gte("created_at", sinceIso)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

      const sessions = sessionsRes.data ?? [];
      const quizzes = quizzesRes.data ?? [];
      const recentErrors = errorLogsRes.data ?? [];

      const totalSeconds = sessions.reduce(
        (acc, s) => acc + (s.duration_seconds ?? 0),
        0
      );
      const totalMinutes = Math.round(totalSeconds / 60);
      const sessionsCompleted = sessions.filter(
        (s) => s.status === "completed"
      ).length;

      // Only count first attempt per module toward Weekly Report score
      const seenQuizModules = new Set<string>();
      const officialQuizzes = quizzes.filter((q) => {
        const meta = q.details_json as
          | { is_first_attempt?: boolean }
          | unknown[]
          | null;
        if (
          meta &&
          !Array.isArray(meta) &&
          meta.is_first_attempt === false
        ) {
          return false;
        }
        if (q.module_id) {
          if (seenQuizModules.has(q.module_id)) return false;
          seenQuizModules.add(q.module_id);
        }
        return true;
      });

      let averageQuizScore: number | null = null;
      if (officialQuizzes.length > 0) {
        const pctSum = officialQuizzes.reduce((acc, q) => {
          const total = Math.max(1, q.total_questions ?? 1);
          return acc + ((q.score ?? 0) / total) * 100;
        }, 0);
        averageQuizScore = Number((pctSum / officialQuizzes.length).toFixed(2));
      }

      // Compute top 3 recurring error categories this week
      const categoryCounts = new Map<string, number>();
      for (const err of recentErrors) {
        categoryCounts.set(
          err.category,
          (categoryCounts.get(err.category) ?? 0) + 1
        );
      }
      const topCategories = [...categoryCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

      let summaryMarkdown = "";

      if (ai) {
        try {
          const prompt = `You are BandEight AI Coach writing a concise, honest, Warm Editorial Weekly Progress Report for an IELTS Academic Band ${user.target_band ?? 8.0} candidate.

RULES:
- Write explanations, reflections, and coaching strategy in clear, encouraging Bahasa Indonesia.
- Write any corrected example sentences in natural C1 Academic English.
- Never use emojis.
- Use clean Markdown with short headings:
  ### Evaluasi Konsistensi
  ### 3 Pola Kesalahan Utama Minggu Ini
  ### Fokus Strategis Minggu Depan

WEEKLY DATA (${weekStart} to ${weekEnd}):
- Learner Name: ${user.full_name || "Pelajar BandEight"}
- Total Study Minutes: ${totalMinutes} minutes
- Completed >=15-Min Sessions: ${sessionsCompleted} sessions
- Active Streak: ${user.current_streak ?? 0} days
- Quiz Attempts: ${quizzes.length} (Average Score: ${averageQuizScore !== null ? `${averageQuizScore}%` : "No quizzes taken"})
- Top Recurring Error Categories: ${
            topCategories.length > 0
              ? topCategories.map(([cat, count]) => `${cat} (${count}x)`).join(", ")
              : "None recorded this week"
          }
- Sample Mistakes:
${
  recentErrors
    .slice(0, 5)
    .map((e) => `- [${e.category}] "${e.original_sentence}" -> "${e.corrected_sentence}"`)
    .join("\n") || "- None"
}`;

          const aiRes = await ai.models.generateContent({
            model: GEMINI_PRO_MODEL,
            contents: prompt,
            config: {
              temperature: 0.35,
              maxOutputTokens: 900,
            },
          });

          summaryMarkdown = aiRes.text?.trim() || "";
        } catch (aiErr) {
          console.error(
            `[/api/cron/weekly-report] Gemini failed for ${user.id}:`,
            aiErr
          );
        }
      }

      if (!summaryMarkdown) {
        const topCatText =
          topCategories.length > 0
            ? topCategories
                .map(([cat, count]) => `- \`${cat}\` (${count} kali)`)
                .join("\n")
            : "- Belum ada pola kesalahan baru yang tercatat minggu ini.";

        summaryMarkdown = `### Evaluasi Konsistensi
Minggu ini kamu mencatat total **${totalMinutes} menit** belajar dengan **${sessionsCompleted} sesi tuntas** (>= 15 menit) dan rata-rata skor kuis **${averageQuizScore !== null ? `${averageQuizScore.toFixed(0)}%` : "belum ada kuis"}**.

### Pola Kesalahan Utama Minggu Ini
${topCatText}

### Fokus Strategis Minggu Depan
Pertahankan jadwal rutin pukul 21.00 WIB minimal 15 menit per hari dan selesaikan seluruh item *Error Log* yang jatuh tempo setiap hari Minggu.`;
      }

      const { error: insertErr } = await supabase.from("weekly_reports").insert({
        user_id: user.id,
        week_start: weekStart,
        week_end: weekEnd,
        total_minutes: totalMinutes,
        sessions_completed: sessionsCompleted,
        average_quiz_score: averageQuizScore,
        ai_summary_markdown: summaryMarkdown,
      });

      if (insertErr) {
        errors.push(`DB ${user.id}: ${insertErr.message}`);
        continue;
      }
      saved++;

      if (emailReady && user.email_reminder_enabled && user.email) {
        const mailRes = await sendWeeklyReportEmail({
          to: user.email,
          fullName: user.full_name,
          weekStart,
          weekEnd,
          totalMinutes,
          sessionsCompleted,
          averageQuizScore,
          summaryMarkdown,
          siteUrl,
        });

        if (mailRes.ok) {
          emailed++;
        } else {
          errors.push(`Email ${user.email}: ${mailRes.error || "failed"}`);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      weekStart,
      weekEnd,
      modelUsed: geminiReady ? GEMINI_PRO_MODEL : "fallback-template",
      processed: profiles?.length ?? 0,
      saved,
      emailed,
      errors,
    });
  } catch (err) {
    console.error("[/api/cron/weekly-report] Error:", err);
    return NextResponse.json(
      { error: "Cron weekly-report mengalami kegagalan internal." },
      { status: 500 }
    );
  }
}

