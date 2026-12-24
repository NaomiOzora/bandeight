import { Type, type Schema } from "@google/genai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SKILL_LABELS } from "@/lib/curriculum-metadata";
import {
  GEMINI_FLASH_MODEL,
  GEMINI_PRO_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import { resolveDayProgression } from "@/lib/study/day-progression";
import { DEFAULT_FALLBACK_MODULE } from "@/lib/study/default-module";
import { getGoldStandardModule } from "@/lib/study/gold-standard-modules";
import { validateInteractiveModule } from "@/lib/study/validate-interactive-module";
import {
  createAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import type { CurriculumModule, CurriculumSyllabus } from "@/types/database";
import type { InteractiveModuleContent } from "@/types/interactive-module";

const SSR_HYDRATION_TIMEOUT_MS = 10_000;
const FAILURE_COOLDOWN_MS = 60_000;

// Process-level in-memory caches (survive Next.js dev HMR & warm serverless instances)
const globalCacheHost = globalThis as typeof globalThis & {
  __bandeightInteractiveCache?: Map<string, InteractiveModuleContent>;
  __bandeightInteractiveInflight?: Map<
    string,
    Promise<InteractiveModuleContent | null>
  >;
  __bandeightInteractiveFailedAt?: Map<string, number>;
};

function getMemoryModuleCache(): Map<string, InteractiveModuleContent> {
  if (!globalCacheHost.__bandeightInteractiveCache) {
    globalCacheHost.__bandeightInteractiveCache = new Map();
  }
  return globalCacheHost.__bandeightInteractiveCache;
}

function getInflightMap(): Map<
  string,
  Promise<InteractiveModuleContent | null>
> {
  if (!globalCacheHost.__bandeightInteractiveInflight) {
    globalCacheHost.__bandeightInteractiveInflight = new Map();
  }
  return globalCacheHost.__bandeightInteractiveInflight;
}

function getFailedAtMap(): Map<string, number> {
  if (!globalCacheHost.__bandeightInteractiveFailedAt) {
    globalCacheHost.__bandeightInteractiveFailedAt = new Map();
  }
  return globalCacheHost.__bandeightInteractiveFailedAt;
}

function cacheKeyForSlot(weekNumber: number, dayOfWeek: number): string {
  return `${weekNumber}-${dayOfWeek}`;
}

const INTERACTIVE_MODULE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "meta",
    "theory_and_mechanism",
    "band_comparison",
    "common_traps",
    "writing_method",
    "interactive_drills",
    "model_answer",
  ],
  properties: {
    meta: {
      type: Type.OBJECT,
      required: [
        "title",
        "skill",
        "target_band",
        "estimated_minutes",
        "cefr_level",
      ],
      properties: {
        title: { type: Type.STRING },
        skill: {
          type: Type.STRING,
          enum: [
            "grammar",
            "vocabulary",
            "reading",
            "writing",
            "listening",
            "speaking",
            "review",
          ],
        },
        target_band: { type: Type.STRING },
        estimated_minutes: { type: Type.INTEGER },
        cefr_level: { type: Type.STRING, enum: ["B2+", "C1", "C2"] },
      },
    },
    theory_and_mechanism: {
      type: Type.OBJECT,
      required: [
        "heading",
        "core_explanation_id",
        "ielts_examiner_lens",
        "key_patterns",
      ],
      properties: {
        heading: { type: Type.STRING },
        core_explanation_id: { type: Type.STRING },
        ielts_examiner_lens: { type: Type.STRING },
        key_patterns: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["pattern", "explanation", "example"],
            properties: {
              pattern: { type: Type.STRING },
              explanation: { type: Type.STRING },
              example: { type: Type.STRING },
            },
          },
        },
      },
    },
    band_comparison: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          "topic_label",
          "band_6_sentence",
          "band_8_sentence",
          "upgrade_notes_id",
        ],
        properties: {
          topic_label: { type: Type.STRING },
          band_6_sentence: { type: Type.STRING },
          band_8_sentence: { type: Type.STRING },
          upgrade_notes_id: { type: Type.STRING },
        },
      },
    },
    common_traps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          "trap_title",
          "wrong_example",
          "correct_example",
          "why_it_fails_id",
        ],
        properties: {
          trap_title: { type: Type.STRING },
          wrong_example: { type: Type.STRING },
          correct_example: { type: Type.STRING },
          why_it_fails_id: { type: Type.STRING },
        },
      },
    },
    writing_method: {
      type: Type.OBJECT,
      required: ["formula_name", "steps"],
      properties: {
        formula_name: { type: Type.STRING },
        steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: [
              "step_number",
              "step_name",
              "instruction_id",
              "target_phrases",
            ],
            properties: {
              step_number: { type: Type.INTEGER },
              step_name: { type: Type.STRING },
              instruction_id: { type: Type.STRING },
              target_phrases: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
    interactive_drills: {
      type: Type.OBJECT,
      required: [
        "level_1_recognition",
        "level_2_error_spotting",
        "level_3_production",
      ],
      properties: {
        level_1_recognition: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: [
              "id",
              "type",
              "question",
              "options",
              "correct_answer",
              "explanation_id",
            ],
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["mcq", "fill_blank"] },
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correct_answer: { type: Type.STRING },
              explanation_id: { type: Type.STRING },
            },
          },
        },
        level_2_error_spotting: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: [
              "id",
              "faulty_sentence",
              "error_count",
              "hints_id",
              "corrected_sentence",
              "explanation_id",
            ],
            properties: {
              id: { type: Type.STRING },
              faulty_sentence: { type: Type.STRING },
              error_count: { type: Type.INTEGER },
              hints_id: { type: Type.STRING },
              corrected_sentence: { type: Type.STRING },
              explanation_id: { type: Type.STRING },
            },
          },
        },
        level_3_production: {
          type: Type.OBJECT,
          required: [
            "prompt_id",
            "min_words",
            "max_words",
            "required_targets",
            "rubric_focus",
          ],
          properties: {
            prompt_id: { type: Type.STRING },
            min_words: { type: Type.INTEGER },
            max_words: { type: Type.INTEGER },
            required_targets: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            rubric_focus: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    },
    model_answer: {
      type: Type.OBJECT,
      required: ["band_score", "paragraph", "highlighted_features"],
      properties: {
        band_score: { type: Type.STRING },
        paragraph: { type: Type.STRING },
        highlighted_features: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["phrase", "reason_id"],
            properties: {
              phrase: { type: Type.STRING },
              reason_id: { type: Type.STRING },
            },
          },
        },
      },
    },
  },
};

const ARCHITECT_SYSTEM_PROMPT = `You are a Senior IELTS Curriculum Architect and former Cambridge IELTS Examiner (Band 8.0–9.0 specialist).
Your job is to generate a deep, rigorous, interactive self-study lesson in STRICT JSON format matching InteractiveModuleContent.

NON-NEGOTIABLE RULES:
1. NEVER output short summaries or shallow bullet lists. Every lesson must be substantial enough for a 15–30 minute focused C1/C2 study session.
2. Explanations (*_id) MUST be written in clear, natural, academic Indonesian, while all English examples, drills, and model answers MUST be authentic C1/C2 British/Academic English.
3. Never use emojis.
4. Every lesson MUST contain all 6 mandatory blocks with exact keys:
   - meta: { title, skill, target_band, estimated_minutes, cefr_level }
   - theory_and_mechanism: { heading, core_explanation_id, ielts_examiner_lens, key_patterns: [{ pattern, explanation, example }] (min 3 items) }
   - band_comparison: [{ topic_label, band_6_sentence, band_8_sentence, upgrade_notes_id }] (min 4 pairs)
   - common_traps: [{ trap_title, wrong_example, correct_example, why_it_fails_id }] (min 3 traps)
   - writing_method: { formula_name, steps: [{ step_number, step_name, instruction_id, target_phrases }] (4 steps) }
   - interactive_drills: {
       level_1_recognition: [{ id, type ("mcq"|"fill_blank"), question, options (4 strings), correct_answer, explanation_id }] (min 3 items),
       level_2_error_spotting: [{ id, faulty_sentence, error_count, hints_id, corrected_sentence, explanation_id }] (min 2 items),
       level_3_production: { prompt_id, min_words, max_words, required_targets (3-5 items), rubric_focus (4 IELTS criteria) }
     }
   - model_answer: { band_score ("8.5"), paragraph, highlighted_features: [{ phrase, reason_id }] (min 3 items) }
5. Output ONLY valid JSON. Do not wrap in markdown or add extra commentary.`;

async function generateInteractiveJsonWithGemini(params: {
  title: string;
  skill: string;
  weekNumber: number;
  phase: number;
  monthNumber: number;
  referenceSource: string;
  syllabus?: CurriculumSyllabus | null;
  legacyMarkdown?: string;
}): Promise<InteractiveModuleContent | null> {
  if (!isGeminiConfigured()) return null;

  const skillLabel =
    SKILL_LABELS[params.skill as keyof typeof SKILL_LABELS] ?? params.skill;

  const userPrompt = `Generate a complete 6-block InteractiveModuleContent JSON for this BandEight IELTS Academic Band 8.0+ session:

- Title: ${params.title}
- Skill Focus: ${params.skill} (${skillLabel})
- Phase: ${params.phase} | Month: ${params.monthNumber} | Week: ${params.weekNumber}/104
- Primary Reference: ${params.referenceSource}
${
  params.syllabus
    ? `- Weekly Theme: ${params.syllabus.theme_title}
- Weekly Grammar Topic: ${params.syllabus.grammar_topic}
- Weekly Vocabulary Topic: ${params.syllabus.vocabulary_topic}
- Weekly IELTS Skill Focus: ${params.syllabus.ielts_skill_focus}`
    : ""
}
${
  params.legacyMarkdown && params.legacyMarkdown.length > 80
    ? `- Existing Lesson Outline to Expand & Deepen:\n${params.legacyMarkdown.slice(0, 1500)}`
    : ""
}

Return ONLY a single valid JSON object matching InteractiveModuleContent.`;

  const ai = getGeminiClient();

  // Try fast lite model first (constrained decoding via responseSchema avoids JSON syntax errors)
  for (const model of [GEMINI_FLASH_MODEL, GEMINI_PRO_MODEL]) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: ARCHITECT_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: INTERACTIVE_MODULE_SCHEMA,
          temperature: 0.35,
          maxOutputTokens: 8192,
        },
      });

      const rawText = response.text?.trim() || "";
      if (!rawText) continue;

      const parsed = JSON.parse(rawText) as unknown;
      const validated = validateInteractiveModule(parsed);
      if (validated) {
        return validated;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[module-loader] Interactive JSON fallback (${model}): ${msg}`);
    }
  }

  return null;
}

async function persistContentJson(
  payload: {
    phase: number;
    month_number: number;
    week_number: number;
    day_of_week: number;
    skill_focus: string;
    title: string;
    reference_source: string | null;
    content_markdown: string;
    content_json: InteractiveModuleContent;
  }
): Promise<CurriculumModule | null> {
  if (!isSupabaseAdminConfigured()) return null;

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("curriculum_modules")
      .upsert(payload, {
        onConflict: "phase,month_number,week_number,day_of_week",
      })
      .select("*")
      .single<CurriculumModule>();

    if (!error && data) {
      return data;
    }
  } catch (err) {
    console.error("[module-loader] Failed to cache content_json:", err);
  }
  return null;
}

/**
 * Ensures any loaded CurriculumModule (including direct ?moduleId=... visits)
 * has a validated 6-block InteractiveModuleContent JSON, generating and caching
 * it once via Gemini when absent.
 */
export async function hydrateInteractiveModule(
  mod: CurriculumModule,
  supabase: SupabaseClient
): Promise<{
  module: CurriculumModule;
  dataSource: "supabase" | "generated-cached";
}> {
  const slotKey = cacheKeyForSlot(mod.week_number, mod.day_of_week);
  const memCache = getMemoryModuleCache();

  const alreadyValid = validateInteractiveModule(mod.content_json);
  if (alreadyValid) {
    memCache.set(slotKey, alreadyValid);
    return {
      module: { ...mod, content_json: alreadyValid },
      dataSource: "supabase",
    };
  }

  // Fast in-memory server cache hit (0 DB writes, 0 Gemini calls)
  const fromMemory = memCache.get(slotKey);
  if (fromMemory) {
    return {
      module: { ...mod, content_json: fromMemory },
      dataSource: "generated-cached",
    };
  }

  // Check built-in Gold-Standard modules first (Week 1 Days 1-3)
  const gold = getGoldStandardModule(mod.week_number, mod.day_of_week);
  if (gold) {
    memCache.set(slotKey, gold);
    const cached = await persistContentJson({
      phase: mod.phase,
      month_number: mod.month_number,
      week_number: mod.week_number,
      day_of_week: mod.day_of_week,
      skill_focus: mod.skill_focus,
      title: gold.meta.title || mod.title,
      reference_source: mod.reference_source,
      content_markdown: mod.content_markdown,
      content_json: gold,
    });

    return {
      module: cached ?? { ...mod, title: gold.meta.title, content_json: gold },
      dataSource: cached ? "generated-cached" : "supabase",
    };
  }

  // Skip repeated Gemini calls during brief cooldown after an outage/failure
  const failedAtMap = getFailedAtMap();
  const lastFailedAt = failedAtMap.get(slotKey);
  if (lastFailedAt && Date.now() - lastFailedAt < FAILURE_COOLDOWN_MS) {
    return { module: mod, dataSource: "supabase" };
  }

  // Deduplicate concurrent SSR/prefetch requests for the same module slot
  const inflightMap = getInflightMap();
  let generationPromise = inflightMap.get(slotKey);

  if (!generationPromise) {
    const { data: syllabus } = await supabase
      .from("curriculum_syllabus")
      .select("*")
      .eq("week_number", mod.week_number)
      .maybeSingle<CurriculumSyllabus>();

    const referenceSource =
      mod.reference_source ||
      syllabus?.primary_book_reference ||
      "BandEight IELTS Academic 8.0 Roadmap";

    generationPromise = (async () => {
      try {
        const generated = await generateInteractiveJsonWithGemini({
          title: mod.title,
          skill: mod.skill_focus,
          weekNumber: mod.week_number,
          phase: mod.phase,
          monthNumber: mod.month_number,
          referenceSource,
          syllabus,
          legacyMarkdown: mod.content_markdown,
        });

        if (generated) {
          memCache.set(slotKey, generated);
          failedAtMap.delete(slotKey);
          await persistContentJson({
            phase: mod.phase,
            month_number: mod.month_number,
            week_number: mod.week_number,
            day_of_week: mod.day_of_week,
            skill_focus: mod.skill_focus,
            title: mod.title,
            reference_source:
              mod.reference_source || syllabus?.primary_book_reference || null,
            content_markdown: mod.content_markdown,
            content_json: generated,
          });
          return generated;
        }

        failedAtMap.set(slotKey, Date.now());
        return null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[module-loader] Background hydration skipped: ${msg}`);
        failedAtMap.set(slotKey, Date.now());
        return null;
      } finally {
        inflightMap.delete(slotKey);
      }
    })();

    inflightMap.set(slotKey, generationPromise);
  }

  // Wait up to SSR_HYDRATION_TIMEOUT_MS so the page NEVER hangs on loading skeleton;
  // if slower, render markdown immediately while background generation finishes & caches to DB.
  const timedResult = await Promise.race<
    InteractiveModuleContent | null | "timeout"
  >([
    generationPromise,
    new Promise<"timeout">((resolve) =>
      setTimeout(() => resolve("timeout"), SSR_HYDRATION_TIMEOUT_MS)
    ),
  ]);

  if (timedResult && timedResult !== "timeout") {
    return {
      module: { ...mod, content_json: timedResult },
      dataSource: "generated-cached",
    };
  }

  return { module: mod, dataSource: "supabase" };
}

/**
 * Loads the sequential curriculum module for a learner's current_day_index (1-730).
 * Always returns a validated 6-block InteractiveModuleContent when possible,
 * generating once via Gemini and caching permanently in curriculum_modules.content_json.
 */
export async function loadOrGenerateModuleForDay(
  dayIndex: number,
  supabase: SupabaseClient
): Promise<{
  module: CurriculumModule;
  dataSource: "supabase" | "generated-cached" | "fallback";
}> {
  const pos = resolveDayProgression(dayIndex);

  // 1. Check existing row in curriculum_modules
  const { data: existing } = await supabase
    .from("curriculum_modules")
    .select("*")
    .eq("week_number", pos.weekNumber)
    .eq("day_of_week", pos.dayOfWeek)
    .maybeSingle<CurriculumModule>();

  if (existing) {
    return hydrateInteractiveModule(existing, supabase);
  }

  // 2. Look up the locked 104-week curriculum_syllabus blueprint for this week
  const { data: syllabus } = await supabase
    .from("curriculum_syllabus")
    .select("*")
    .eq("week_number", pos.weekNumber)
    .maybeSingle<CurriculumSyllabus>();

  if (!syllabus) {
    const fallbackGold = getGoldStandardModule(1, 1);
    return {
      module: {
        ...DEFAULT_FALLBACK_MODULE,
        content_json: fallbackGold,
      },
      dataSource: "fallback",
    };
  }

  const skillLabel = SKILL_LABELS[pos.skillFocus] ?? pos.skillFocus;
  const generatedTitle = `${syllabus.theme_title}: ${skillLabel}`;

  const generatedJson = await generateInteractiveJsonWithGemini({
    title: generatedTitle,
    skill: pos.skillFocus,
    weekNumber: syllabus.week_number,
    phase: syllabus.phase,
    monthNumber: syllabus.month_number,
    referenceSource: syllabus.primary_book_reference,
    syllabus,
  });

  const summaryMarkdown = `## ${skillLabel} (15–25 Menit)

### Core Focus
- **Theme:** ${syllabus.theme_title}
- **Grammar Focus:** ${syllabus.grammar_topic}
- **Vocabulary Focus:** ${syllabus.vocabulary_topic}
- **Reference:** ${syllabus.primary_book_reference}`;

  if (generatedJson) {
    const cached = await persistContentJson({
      phase: syllabus.phase,
      month_number: syllabus.month_number,
      week_number: syllabus.week_number,
      day_of_week: pos.dayOfWeek,
      skill_focus: pos.skillFocus,
      title: generatedJson.meta.title || generatedTitle,
      reference_source: syllabus.primary_book_reference,
      content_markdown: summaryMarkdown,
      content_json: generatedJson,
    });

    return {
      module: cached ?? {
        id: `generated-w${pos.weekNumber}-d${pos.dayOfWeek}`,
        phase: syllabus.phase,
        month_number: syllabus.month_number,
        week_number: syllabus.week_number,
        day_of_week: pos.dayOfWeek,
        skill_focus: pos.skillFocus,
        title: generatedJson.meta.title || generatedTitle,
        reference_source: syllabus.primary_book_reference,
        content_markdown: summaryMarkdown,
        content_json: generatedJson,
        created_at: new Date().toISOString(),
      },
      dataSource: "generated-cached",
    };
  }

  return {
    module: {
      id: `syllabus-w${pos.weekNumber}-d${pos.dayOfWeek}`,
      phase: syllabus.phase,
      month_number: syllabus.month_number,
      week_number: syllabus.week_number,
      day_of_week: pos.dayOfWeek,
      skill_focus: pos.skillFocus,
      title: generatedTitle,
      reference_source: syllabus.primary_book_reference,
      content_markdown: summaryMarkdown,
      content_json: null,
      created_at: new Date().toISOString(),
    },
    dataSource: "generated-cached",
  };
}
