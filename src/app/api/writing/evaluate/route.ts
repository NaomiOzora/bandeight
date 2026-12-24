import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { getUserMemoryContext } from "@/lib/ai/memory";
import {
  GEMINI_FLASH_MODEL,
  GEMINI_PRO_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export interface WritingSentenceComparison {
  category: string;
  original_sentence: string;
  band7_natural: string;
  band8_upgrade: string;
  explanation_id: string;
}

export interface WritingEvaluationResult {
  overall_band: number;
  word_count: number;
  criteria: {
    task_achievement_response: number;
    coherence_cohesion: number;
    lexical_resource: number;
    grammatical_range_accuracy: number;
  };
  summary_id: string;
  sentence_comparisons: WritingSentenceComparison[];
  actionable_tip_id: string;
  saved_error_logs: number;
}

const WRITING_EVAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overall_band: { type: Type.NUMBER },
    criteria: {
      type: Type.OBJECT,
      properties: {
        task_achievement_response: { type: Type.NUMBER },
        coherence_cohesion: { type: Type.NUMBER },
        lexical_resource: { type: Type.NUMBER },
        grammatical_range_accuracy: { type: Type.NUMBER },
      },
      required: [
        "task_achievement_response",
        "coherence_cohesion",
        "lexical_resource",
        "grammatical_range_accuracy",
      ],
    },
    summary_id: { type: Type.STRING },
    sentence_comparisons: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          original_sentence: { type: Type.STRING },
          band7_natural: { type: Type.STRING },
          band8_upgrade: { type: Type.STRING },
          explanation_id: { type: Type.STRING },
        },
        required: [
          "category",
          "original_sentence",
          "band7_natural",
          "band8_upgrade",
          "explanation_id",
        ],
      },
    },
    actionable_tip_id: { type: Type.STRING },
  },
  required: [
    "overall_band",
    "criteria",
    "summary_id",
    "sentence_comparisons",
    "actionable_tip_id",
  ],
};

function roundToHalfBand(value: number): number {
  const clamped = Math.min(9, Math.max(4, Number(value) || 5.5));
  return Math.round(clamped * 2) / 2;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      taskType?: "task1" | "task2" | "micro_writing";
      promptText?: string;
      essayText?: string;
    };

    const taskType = body.taskType ?? "micro_writing";
    const promptText = (body.promptText ?? "").trim().slice(0, 1500);
    const essayText = (body.essayText ?? "").trim().slice(0, 8000);

    const wordCount = essayText
      ? essayText.split(/\s+/).filter(Boolean).length
      : 0;

    if (wordCount < 15) {
      return NextResponse.json(
        {
          error:
            "Tulis minimal 15 kata dalam bahasa Inggris agar penguji IELTS dapat mengevaluasi tulisanmu secara akurat.",
        },
        { status: 400 }
      );
    }

    let userId: string | null = null;
    let supabase: Awaited<ReturnType<typeof createClient>> | null = null;

    if (isSupabaseConfigured()) {
      supabase = await createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return NextResponse.json(
          { error: "Silakan masuk untuk mengevaluasi Writing." },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    const memory = await getUserMemoryContext(userId, supabase ?? undefined);

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum diatur di .env.local. Tambahkan API key Gemini untuk mengaktifkan Strict Writing Examiner.",
        },
        { status: 503 }
      );
    }

    const examinerPrompt = `You are a STRICT official IELTS Academic Writing Examiner calibrated to prevent score inflation.

${memory.systemPromptBlock}

STRICT EXAMINER CALIBRATION RULES (MANDATORY):
1. If there are MORE THAN 2 basic Subject-Verb Agreement, Article (a/an/the), or Tense errors per 150 words, Grammatical Range & Accuracy MUST NOT exceed Band 6.0 (never 7.0+).
2. Overuse of memorized mechanical linkers (Moreover, Furthermore, In addition, In conclusion repeated mechanically across sentences) caps Coherence & Cohesion at Band 6.5 maximum.
3. Band 8.0+ is ONLY awarded when the majority of sentences are genuinely error-free, vocabulary relies on natural C1 collocations (never forced thesaurus words), and ideas progress logically.
4. Round all criterion scores and overall_band to the nearest .0 or .5.

OUTPUT FORMAT REQUIREMENTS:
- Provide estimated scores for all 4 official IELTS Writing criteria + overall_band.
- Provide sentence_comparisons (up to 5 highest-impact sentences from the candidate's text):
  - original_sentence: verbatim sentence from candidate's text
  - band7_natural: natural, clear Band 7.0 correction
  - band8_upgrade: precise C1 Academic Band 8.0+ upgrade
  - explanation_id: concise Bahasa Indonesia explanation of WHY the original sentence lost marks
  - category: snake_case error category (e.g., subject_verb_agreement, articles, tenses, cohesion, collocation, complex_clauses)
- summary_id and actionable_tip_id MUST be in clear, honest, encouraging Bahasa Indonesia.
- Never use emojis.

TASK TYPE: ${taskType}
WORD COUNT: ${wordCount}
WRITING PROMPT:
${promptText || "(Academic paragraph / IELTS Writing practice)"}

CANDIDATE SUBMISSION:
${essayText}`;

    const ai = getGeminiClient();
    let rawText = "";

    try {
      const res = await ai.models.generateContent({
        model: GEMINI_PRO_MODEL,
        contents: examinerPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: WRITING_EVAL_SCHEMA,
          temperature: 0.2,
        },
      });
      rawText = res.text?.trim() || "";
    } catch {
      // Automatic resilience fallback to Gemini 2.5 Flash if Pro quota is tight
      const res = await ai.models.generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: examinerPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: WRITING_EVAL_SCHEMA,
          temperature: 0.2,
        },
      });
      rawText = res.text?.trim() || "";
    }

    const parsed = JSON.parse(rawText) as WritingEvaluationResult;

    const comparisons = Array.isArray(parsed.sentence_comparisons)
      ? parsed.sentence_comparisons.slice(0, 5).map((item) => ({
          category: (item.category || "writing_grammar")
            .toLowerCase()
            .replace(/[^a-z0-9_]+/g, "_"),
          original_sentence: item.original_sentence || "",
          band7_natural: item.band7_natural || "",
          band8_upgrade: item.band8_upgrade || "",
          explanation_id: item.explanation_id || "",
        }))
      : [];

    let savedErrorLogs = 0;
    if (supabase && userId && comparisons.length > 0) {
      const nextReviewAt = new Date(
        Date.now() + 3 * 24 * 60 * 60 * 1000
      ).toISOString();

      const rows = comparisons
        .filter((c) => c.original_sentence && (c.band8_upgrade || c.band7_natural))
        .slice(0, 3)
        .map((c) => ({
          user_id: userId,
          category: c.category,
          original_sentence: c.original_sentence,
          corrected_sentence: c.band8_upgrade || c.band7_natural,
          explanation_id: c.explanation_id,
          review_stage: 1,
          next_review_at: nextReviewAt,
        }));

      if (rows.length > 0) {
        const { data: inserted } = await supabase
          .from("error_logs")
          .insert(rows)
          .select("id");
        savedErrorLogs = inserted?.length ?? 0;
      }
    }

    const result: WritingEvaluationResult = {
      overall_band: roundToHalfBand(parsed.overall_band),
      word_count: wordCount,
      criteria: {
        task_achievement_response: roundToHalfBand(
          parsed.criteria?.task_achievement_response
        ),
        coherence_cohesion: roundToHalfBand(parsed.criteria?.coherence_cohesion),
        lexical_resource: roundToHalfBand(parsed.criteria?.lexical_resource),
        grammatical_range_accuracy: roundToHalfBand(
          parsed.criteria?.grammatical_range_accuracy
        ),
      },
      summary_id:
        parsed.summary_id?.trim() ||
        "Evaluasi tulisan selesai. Pelajari perbandingan kalimat Band 7.0 dan Band 8.0+ di bawah ini.",
      sentence_comparisons: comparisons,
      actionable_tip_id:
        parsed.actionable_tip_id?.trim() ||
        "Perbaiki pola kesalahan teratas sebelum menulis paragraf berikutnya.",
      saved_error_logs: savedErrorLogs,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/writing/evaluate] Error:", err);
    return NextResponse.json(
      { error: "Gagal mengevaluasi tulisan. Periksa API key Gemini atau coba lagi." },
      { status: 500 }
    );
  }
}

