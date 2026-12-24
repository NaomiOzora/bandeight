import type { SkillFocus } from "@/types/database";

export const DAILY_SKILL_ROTATION: Record<number, SkillFocus> = {
  1: "grammar",
  2: "listening",
  3: "vocabulary",
  4: "speaking",
  5: "reading",
  6: "writing",
  7: "review",
};

export interface DayProgressionPosition {
  dayIndex: number; // 1..730
  weekNumber: number; // 1..104
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  phase: 1 | 2 | 3 | 4;
  monthNumber: number; // 1..24
  skillFocus: SkillFocus;
  isBossFightWeek: boolean;
  quarterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

/**
 * Deterministic mapping from sequential current_day_index (1..730)
 * to 104-week / 24-month / 4-phase curriculum coordinates.
 * Never skips ahead when a learner misses a calendar day.
 */
export function resolveDayProgression(rawDayIndex: number): DayProgressionPosition {
  const dayIndex = Math.min(730, Math.max(1, Math.floor(rawDayIndex || 1)));
  const weekNumber = Math.min(104, Math.floor((dayIndex - 1) / 7) + 1);
  const dayOfWeek = (((dayIndex - 1) % 7) + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7;

  const monthNumber = Math.min(24, Math.ceil((weekNumber / 104) * 24));
  const phase = (Math.min(4, Math.ceil(monthNumber / 6)) as 1 | 2 | 3 | 4);
  const skillFocus = DAILY_SKILL_ROTATION[dayOfWeek] ?? "grammar";

  // Quarterly Boss Fight unlocks every multiple of 12 weeks (12, 24, 36, 48, 60, 72, 84, 96) + capstone Week 104
  const isBossFightWeek = weekNumber % 12 === 0 || weekNumber === 104;
  const quarterNumber = Math.min(
    8,
    Math.max(1, Math.ceil(weekNumber / 13))
  ) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

  return {
    dayIndex,
    weekNumber,
    dayOfWeek,
    phase,
    monthNumber,
    skillFocus,
    isBossFightWeek,
    quarterNumber,
  };
}

