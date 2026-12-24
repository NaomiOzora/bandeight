import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveDayProgression } from "@/lib/study/day-progression";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export interface TopWeakness {
  category: string;
  count: number;
  sampleOriginal: string;
  sampleCorrected: string;
}

export interface UserMemoryContext {
  phase: number;
  month: number;
  week: number;
  dayIndex: number;
  targetBand: number;
  topWeaknesses: TopWeakness[];
  bandTrajectory: string;
  activeErrorCount: number;
  systemPromptBlock: string;
}

const DEFAULT_MEMORY_CONTEXT: UserMemoryContext = {
  phase: 1,
  month: 1,
  week: 1,
  dayIndex: 1,
  targetBand: 8.0,
  topWeaknesses: [],
  bandTrajectory: "Belum ada skor ujian diagnostik (Tahap awal Fase 1).",
  activeErrorCount: 0,
  systemPromptBlock:
    "USER MEMORY PROFILE: User is currently in Phase 1, Month 1 (Week 1, Day 1/730). Target: IELTS Academic Band 8.0. No recurring error categories recorded yet. Watch carefully for Subject-Verb Agreement, Articles (a/an/the), and Tense accuracy, and gently point out mistakes in Bahasa Indonesia whenever they occur.",
};

/**
 * Retrieves the learner's dynamic long-term memory profile from Supabase:
 * 1. Current Phase, Month, Week, and sequential Day Index (1-730)
 * 2. Top 5 Active Weaknesses (highest-frequency unmastered categories from error_logs)
 * 3. Recent Band Score trajectory from boss_fight_results & quiz_attempts
 */
export async function getUserMemoryContext(
  userId: string | null | undefined,
  existingClient?: SupabaseClient
): Promise<UserMemoryContext> {
  if (!userId || !isSupabaseConfigured()) {
    return DEFAULT_MEMORY_CONTEXT;
  }

  try {
    const supabase = existingClient ?? (await createClient());

    const [profileRes, errorsRes, bossRes, quizRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("current_day_index, target_band, current_streak")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("error_logs")
        .select("category, original_sentence, corrected_sentence, created_at")
        .eq("user_id", userId)
        .lt("review_stage", 4)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("boss_fight_results")
        .select(
          "quarter_number, estimated_listening, estimated_reading, estimated_writing, estimated_speaking, overall_estimated_band"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("quiz_attempts")
        .select("score, total_questions")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const dayIndex = profileRes.data?.current_day_index ?? 1;
    const targetBand = Number(profileRes.data?.target_band ?? 8.0);
    const pos = resolveDayProgression(dayIndex);

    // Aggregate Top 5 Active Weaknesses by frequency
    const freqMap = new Map<string, TopWeakness>();
    const activeErrors = errorsRes.data ?? [];
    for (const row of activeErrors) {
      const cat = (row.category || "grammar_accuracy").trim();
      const existing = freqMap.get(cat);
      if (existing) {
        existing.count += 1;
      } else {
        freqMap.set(cat, {
          category: cat,
          count: 1,
          sampleOriginal: row.original_sentence || "",
          sampleCorrected: row.corrected_sentence || "",
        });
      }
    }

    const topWeaknesses = [...freqMap.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Build Band Trajectory summary
    const bossRows = bossRes.data ?? [];
    const quizRows = quizRes.data ?? [];
    let bandTrajectory = "Belum ada hasil Quarterly Boss Fight.";

    if (bossRows.length > 0) {
      const latest = bossRows[0];
      const parts = [
        `Latest Boss Fight Q${latest.quarter_number}: Overall Band ${Number(latest.overall_estimated_band).toFixed(1)}`,
      ];
      if (latest.estimated_listening != null)
        parts.push(`L:${Number(latest.estimated_listening).toFixed(1)}`);
      if (latest.estimated_reading != null)
        parts.push(`R:${Number(latest.estimated_reading).toFixed(1)}`);
      if (latest.estimated_writing != null)
        parts.push(`W:${Number(latest.estimated_writing).toFixed(1)}`);
      if (latest.estimated_speaking != null)
        parts.push(`S:${Number(latest.estimated_speaking).toFixed(1)}`);
      bandTrajectory = parts.join(" | ");
    } else if (quizRows.length > 0) {
      const avgPct = Math.round(
        quizRows.reduce(
          (acc, q) =>
            acc + ((q.score ?? 0) / Math.max(1, q.total_questions ?? 1)) * 100,
          0
        ) / quizRows.length
      );
      bandTrajectory = `Recent 5-quiz average accuracy: ${avgPct}%`;
    }

    const topErrorsText =
      topWeaknesses.length > 0
        ? topWeaknesses
            .map(
              (w, idx) =>
                `${idx + 1}. ${w.category} (${w.count}x, e.g. "${w.sampleOriginal}" -> "${w.sampleCorrected}")`
            )
            .join("; ")
        : "None logged yet (watch out for SVA, Articles, and Tenses)";

    const systemPromptBlock = `USER MEMORY PROFILE: User is currently in Phase ${pos.phase}, Month ${pos.monthNumber} (Week ${pos.weekNumber}, Day ${pos.dayIndex}/730, Target Band ${targetBand.toFixed(1)}). Band trajectory: ${bandTrajectory}. Their top recurring grammar/lexical weaknesses are: ${topErrorsText}. Actively watch out for these exact mistakes in their writing/speaking, and gently point them out in Bahasa Indonesia whenever they recur.`;

    return {
      phase: pos.phase,
      month: pos.monthNumber,
      week: pos.weekNumber,
      dayIndex: pos.dayIndex,
      targetBand,
      topWeaknesses,
      bandTrajectory,
      activeErrorCount: activeErrors.length,
      systemPromptBlock,
    };
  } catch {
    return DEFAULT_MEMORY_CONTEXT;
  }
}

