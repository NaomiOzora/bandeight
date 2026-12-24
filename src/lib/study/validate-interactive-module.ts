import type {
  InteractiveModuleContent,
  InteractiveSkillType,
} from "@/types/interactive-module";

const VALID_SKILLS: InteractiveSkillType[] = [
  "grammar",
  "vocabulary",
  "reading",
  "writing",
  "listening",
  "speaking",
  "review",
];

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

/**
 * Strict runtime validator for the 6-block InteractiveModuleContent schema.
 * Rejects shallow, partial, or malformed AI outputs before caching in Supabase.
 */
export function validateInteractiveModule(
  raw: unknown
): InteractiveModuleContent | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  // Meta
  const meta = obj.meta as Record<string, unknown> | undefined;
  if (!meta || !isNonEmptyString(meta.title)) return null;

  const skill = VALID_SKILLS.includes(meta.skill as InteractiveSkillType)
    ? (meta.skill as InteractiveSkillType)
    : "grammar";

  const cefr =
    meta.cefr_level === "B2+" ||
    meta.cefr_level === "C1" ||
    meta.cefr_level === "C2"
      ? meta.cefr_level
      : "C1";

  // Blok 1: Theory & Mechanism
  const theory = obj.theory_and_mechanism as
    | Record<string, unknown>
    | undefined;
  if (
    !theory ||
    !isNonEmptyString(theory.heading) ||
    !isNonEmptyString(theory.core_explanation_id) ||
    !isNonEmptyString(theory.ielts_examiner_lens) ||
    !Array.isArray(theory.key_patterns) ||
    theory.key_patterns.length < 2
  ) {
    return null;
  }

  // Blok 2: Band 6 vs Band 8 Comparison
  if (
    !Array.isArray(obj.band_comparison) ||
    obj.band_comparison.length < 3
  ) {
    return null;
  }

  // Blok 3: Common Traps
  if (!Array.isArray(obj.common_traps) || obj.common_traps.length < 2) {
    return null;
  }

  // Blok 4: Writing Method
  const method = obj.writing_method as Record<string, unknown> | undefined;
  if (
    !method ||
    !isNonEmptyString(method.formula_name) ||
    !Array.isArray(method.steps) ||
    method.steps.length < 3
  ) {
    return null;
  }

  // Blok 5: Interactive Drills
  const drills = obj.interactive_drills as Record<string, unknown> | undefined;
  if (!drills) return null;

  const level1 = drills.level_1_recognition;
  const level2 = drills.level_2_error_spotting;
  const level3 = drills.level_3_production as
    | Record<string, unknown>
    | undefined;

  if (
    !Array.isArray(level1) ||
    level1.length < 2 ||
    !Array.isArray(level2) ||
    level2.length < 1 ||
    !level3 ||
    !isNonEmptyString(level3.prompt_id)
  ) {
    return null;
  }

  // Blok 6: Model Answer Band 8.5
  const modelAnswer = obj.model_answer as Record<string, unknown> | undefined;
  if (!modelAnswer || !isNonEmptyString(modelAnswer.paragraph)) {
    return null;
  }

  return {
    meta: {
      title: meta.title.trim(),
      skill,
      target_band: isNonEmptyString(meta.target_band)
        ? meta.target_band.trim()
        : "8.0+",
      estimated_minutes: Math.min(
        45,
        Math.max(15, Number(meta.estimated_minutes) || 20)
      ),
      cefr_level: cefr,
    },
    theory_and_mechanism: {
      heading: theory.heading.trim(),
      core_explanation_id: theory.core_explanation_id.trim(),
      ielts_examiner_lens: theory.ielts_examiner_lens.trim(),
      key_patterns: theory.key_patterns
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
        .map((p) => ({
          pattern: String(p.pattern ?? "").trim(),
          explanation: String(p.explanation ?? "").trim(),
          example: String(p.example ?? "").trim(),
        }))
        .filter((p) => p.pattern && p.example),
    },
    band_comparison: obj.band_comparison
      .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
      .map((c) => ({
        topic_label: String(c.topic_label ?? "").trim(),
        band_6_sentence: String(c.band_6_sentence ?? "").trim(),
        band_8_sentence: String(c.band_8_sentence ?? "").trim(),
        upgrade_notes_id: String(c.upgrade_notes_id ?? "").trim(),
      }))
      .filter((c) => c.band_6_sentence && c.band_8_sentence),
    common_traps: obj.common_traps
      .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
      .map((t) => ({
        trap_title: String(t.trap_title ?? "").trim(),
        wrong_example: String(t.wrong_example ?? "").trim(),
        correct_example: String(t.correct_example ?? "").trim(),
        why_it_fails_id: String(t.why_it_fails_id ?? "").trim(),
      }))
      .filter((t) => t.wrong_example && t.correct_example),
    writing_method: {
      formula_name: method.formula_name.trim(),
      steps: method.steps
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
        .map((s, idx) => ({
          step_number: Number(s.step_number) || idx + 1,
          step_name: String(s.step_name ?? `Langkah ${idx + 1}`).trim(),
          instruction_id: String(s.instruction_id ?? "").trim(),
          target_phrases: Array.isArray(s.target_phrases)
            ? s.target_phrases.map((x) => String(x).trim()).filter(Boolean)
            : [],
        }))
        .filter((s) => s.instruction_id),
    },
    interactive_drills: {
      level_1_recognition: level1
        .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === "object"))
        .map((q, idx) => ({
          id: String(q.id ?? `rec_${idx + 1}`).trim(),
          type: (q.type === "fill_blank" ? "fill_blank" : "mcq") as
            | "mcq"
            | "fill_blank",
          question: String(q.question ?? "").trim(),
          options: Array.isArray(q.options)
            ? q.options.map((o) => String(o).trim()).filter(Boolean)
            : [],
          correct_answer: String(q.correct_answer ?? "").trim(),
          explanation_id: String(q.explanation_id ?? "").trim(),
        }))
        .filter((q) => q.question && q.options.length >= 2 && q.correct_answer),
      level_2_error_spotting: level2
        .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === "object"))
        .map((q, idx) => ({
          id: String(q.id ?? `err_${idx + 1}`).trim(),
          faulty_sentence: String(q.faulty_sentence ?? "").trim(),
          error_count: Math.max(1, Number(q.error_count) || 1),
          hints_id: String(q.hints_id ?? "").trim(),
          corrected_sentence: String(q.corrected_sentence ?? "").trim(),
          explanation_id: String(q.explanation_id ?? "").trim(),
        }))
        .filter((q) => q.faulty_sentence && q.corrected_sentence),
      level_3_production: {
        prompt_id: level3.prompt_id.trim(),
        min_words: Math.max(30, Number(level3.min_words) || 70),
        max_words: Math.max(60, Number(level3.max_words) || 120),
        required_targets: Array.isArray(level3.required_targets)
          ? level3.required_targets.map((x) => String(x).trim()).filter(Boolean)
          : [],
        rubric_focus: Array.isArray(level3.rubric_focus)
          ? level3.rubric_focus.map((x) => String(x).trim()).filter(Boolean)
          : [
              "Task Response",
              "Coherence & Cohesion",
              "Lexical Resource",
              "Grammatical Range & Accuracy",
            ],
      },
    },
    model_answer: {
      band_score: isNonEmptyString(modelAnswer.band_score)
        ? modelAnswer.band_score.trim()
        : "8.5",
      paragraph: modelAnswer.paragraph.trim(),
      highlighted_features: Array.isArray(modelAnswer.highlighted_features)
        ? modelAnswer.highlighted_features
            .filter((f): f is Record<string, unknown> =>
              Boolean(f && typeof f === "object")
            )
            .map((f) => ({
              phrase: String(f.phrase ?? "").trim(),
              reason_id: String(f.reason_id ?? "").trim(),
            }))
            .filter((f) => f.phrase && f.reason_id)
        : [],
    },
  };
}
