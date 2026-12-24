import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { getUserMemoryContext } from "@/lib/ai/memory";
import {
  GEMINI_FLASH_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { SpeakingEvaluationResult } from "@/types/studio";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB safety guard (~2 min audio is usually 0.5-2 MB)

const SPEAKING_EVAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    transcript: {
      type: Type.STRING,
      description:
        "Accurate verbatim English transcript of what the candidate actually spoke.",
    },
    overall_band: {
      type: Type.NUMBER,
      description:
        "Strict IELTS Speaking overall Band score rounded to nearest 0.5 (e.g. 5.5, 6.0, 6.5, 7.0, 7.5, 8.0).",
    },
    criteria: {
      type: Type.OBJECT,
      properties: {
        fluency_coherence: { type: Type.NUMBER },
        lexical_resource: { type: Type.NUMBER },
        grammatical_range_accuracy: { type: Type.NUMBER },
        pronunciation: { type: Type.NUMBER },
      },
      required: [
        "fluency_coherence",
        "lexical_resource",
        "grammatical_range_accuracy",
        "pronunciation",
      ],
    },
    summary_id: {
      type: Type.STRING,
      description:
        "Clear, honest, encouraging summary in Bahasa Indonesia explaining the candidate's current Band level and primary bottleneck.",
    },
    grammar_corrections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description:
              "Snake_case grammar category e.g. subject_verb_agreement, articles, tenses, prepositions, complex_clauses, word_choice",
          },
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
    collocation_suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          collocation: { type: Type.STRING },
          meaning_id: { type: Type.STRING },
          example_sentence: { type: Type.STRING },
        },
        required: ["collocation", "meaning_id", "example_sentence"],
      },
    },
    actionable_tip_id: {
      type: Type.STRING,
      description: "One concrete practice instruction in Bahasa Indonesia for the next speaking attempt.",
    },
  },
  required: [
    "transcript",
    "overall_band",
    "criteria",
    "summary_id",
    "grammar_corrections",
    "collocation_suggestions",
    "actionable_tip_id",
  ],
};

function roundToHalfBand(value: number): number {
  const clamped = Math.min(9, Math.max(4, Number(value) || 5.5));
  return Math.round(clamped * 2) / 2;
}

function normalizeAudioMimeType(rawMime: string): string {
  const base = rawMime.split(";")[0]?.trim().toLowerCase();
  if (
    base === "audio/webm" ||
    base === "audio/mp4" ||
    base === "audio/mpeg" ||
    base === "audio/mp3" ||
    base === "audio/ogg" ||
    base === "audio/wav" ||
    base === "audio/aac" ||
    base === "audio/x-m4a"
  ) {
    return base === "audio/x-m4a" ? "audio/mp4" : base;
  }
  return "audio/webm";
}

export async function POST(request: Request) {
  try {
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
          { error: "Silakan masuk untuk mengevaluasi rekaman Speaking." },
          { status: 401 }
        );
      }

      userId = user.id;
    }

    const memory = await getUserMemoryContext(userId, supabase ?? undefined);

    const formData = await request.formData();
    const audioField = formData.get("audio");
    const promptTitle = String(formData.get("promptTitle") ?? "").trim();
    const promptCueCard = String(formData.get("promptCueCard") ?? "").trim();
    const durationSeconds = Number(formData.get("durationSeconds") ?? 0);

    if (!audioField || !(audioField instanceof Blob)) {
      return NextResponse.json(
        { error: "Rekaman audio tidak ditemukan. Rekam suara terlebih dahulu." },
        { status: 400 }
      );
    }

    if (audioField.size === 0) {
      return NextResponse.json(
        { error: "Rekaman audio kosong. Pastikan izin mikrofon aktif." },
        { status: 400 }
      );
    }

    if (audioField.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Ukuran rekaman melebihi batas 15 MB (maksimal 2 menit)." },
        { status: 413 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum diatur di .env.local. Tambahkan API key Gemini untuk mengaktifkan evaluasi Speaking multimodal.",
        },
        { status: 503 }
      );
    }

    // Zero-Storage: read purely into memory and encode to base64 without writing to disk or bucket
    const arrayBuffer = await audioField.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = normalizeAudioMimeType(audioField.type || "audio/webm");

    const examinerPrompt = `You are a STRICT official IELTS Academic Speaking Examiner (Band 8.0 calibration) evaluating a Speaking Part 2 audio response.

STRICT EXAMINER CALIBRATION RULES (ANTI-SCORE INFLATION):
- Do NOT inflate scores.
- If there are more than 2 basic Subject-Verb Agreement, Article (a/an/the), or Tense errors per ~150 spoken words, Grammatical Range & Accuracy MUST NOT exceed Band 6.0.
- Overuse of memorized mechanical linkers (Moreover, Furthermore, In conclusion in speech) caps Fluency & Coherence at Band 6.5.
- Band 8.0+ is reserved ONLY for majority error-free utterances, natural C1 collocations, clear pronunciation/intonation, and well-developed ideas across the ~2-minute turn.
- If the recording is very short (< 25 seconds) or mostly silent/unintelligible, reflect that honestly in the Band score and note it in summary_id.

LANGUAGE RULE (BILINGUAL CERDAS):
- transcript, band7_natural, band8_upgrade, collocation, and example_sentence MUST be in natural English.
- summary_id, explanation_id, meaning_id, and actionable_tip_id MUST be in clear, encouraging Bahasa Indonesia.
- Never use emojis.

SPEAKING PART 2 PROMPT:
Title: ${promptTitle || "IELTS Speaking Part 2"}
Cue Card: ${promptCueCard || "(General Part 2 response)"}
Recorded Duration: ${Math.max(0, Math.round(durationSeconds))} seconds

${memory.systemPromptBlock}

Provide up to 4 most impactful grammar_corrections and 4 natural C1 collocation_suggestions relevant to this topic.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Audio,
              },
            },
            { text: examinerPrompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: SPEAKING_EVAL_SCHEMA,
        temperature: 0.2,
      },
    });

    const rawText = response.text?.trim() || "";
    const parsed = JSON.parse(rawText) as SpeakingEvaluationResult;

    const normalized: SpeakingEvaluationResult = {
      transcript: parsed.transcript?.trim() || "(Transkrip tidak terdeteksi)",
      overall_band: roundToHalfBand(parsed.overall_band),
      criteria: {
        fluency_coherence: roundToHalfBand(parsed.criteria?.fluency_coherence),
        lexical_resource: roundToHalfBand(parsed.criteria?.lexical_resource),
        grammatical_range_accuracy: roundToHalfBand(
          parsed.criteria?.grammatical_range_accuracy
        ),
        pronunciation: roundToHalfBand(parsed.criteria?.pronunciation),
      },
      summary_id:
        parsed.summary_id?.trim() ||
        "Evaluasi selesai. Periksa koreksi grammar dan saran collocation di bawah ini.",
      grammar_corrections: Array.isArray(parsed.grammar_corrections)
        ? parsed.grammar_corrections.slice(0, 5).map((item) => ({
            category: (item.category || "speaking_grammar")
              .toLowerCase()
              .replace(/[^a-z0-9_]+/g, "_"),
            original_sentence: item.original_sentence || "",
            band7_natural: item.band7_natural || "",
            band8_upgrade: item.band8_upgrade || "",
            explanation_id: item.explanation_id || "",
          }))
        : [],
      collocation_suggestions: Array.isArray(parsed.collocation_suggestions)
        ? parsed.collocation_suggestions.slice(0, 5)
        : [],
      actionable_tip_id:
        parsed.actionable_tip_id?.trim() ||
        "Ulangi rekaman selama 2 menit dengan menerapkan koreksi grammar utama di atas.",
      saved_error_logs: 0,
    };

    // Save top 3 speaking grammar corrections to error_logs (+3 days Spaced Repetition)
    if (supabase && userId && normalized.grammar_corrections.length > 0) {
      const nextReviewAt = new Date(
        Date.now() + 3 * 24 * 60 * 60 * 1000
      ).toISOString();

      const rows = normalized.grammar_corrections
        .filter((c) => c.original_sentence && (c.band7_natural || c.band8_upgrade))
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
        normalized.saved_error_logs = inserted?.length ?? 0;
      }
    }

    return NextResponse.json(normalized);
  } catch (err) {
    console.error("[/api/speaking/evaluate] Error:", err);
    return NextResponse.json(
      {
        error:
          "Gagal mengevaluasi rekaman Speaking. Pastikan format audio didukung dan GEMINI_API_KEY valid.",
      },
      { status: 500 }
    );
  }
}

