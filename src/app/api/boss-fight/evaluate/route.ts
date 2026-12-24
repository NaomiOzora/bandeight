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

const BOSS_FIGHT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    estimated_listening: { type: Type.NUMBER },
    estimated_reading: { type: Type.NUMBER },
    estimated_writing: { type: Type.NUMBER },
    estimated_speaking: { type: Type.NUMBER },
    overall_estimated_band: { type: Type.NUMBER },
    examiner_feedback_markdown: { type: Type.STRING },
  },
  required: [
    "estimated_reading",
    "estimated_writing",
    "overall_estimated_band",
    "examiner_feedback_markdown",
  ],
};

function roundBand(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 5.5;
  const clamped = Math.min(9, Math.max(4, num));
  return Math.round(clamped * 2) / 2;
}

function roundOptionalBand(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return roundBand(num);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      quarterNumber?: number;
      durationMinutes?: number;
      readingAnswers?: string;
      writingEssay?: string;
      listeningScoreRaw?: number | null;
      speakingSummary?: string;
    };

    const quarterNumber = Math.min(
      8,
      Math.max(1, Math.floor(Number(body.quarterNumber ?? 1)))
    );
    const durationMinutes = Math.max(
      1,
      Math.floor(Number(body.durationMinutes ?? 45))
    );
    const readingAnswers = (body.readingAnswers ?? "").trim().slice(0, 4000);
    const writingEssay = (body.writingEssay ?? "").trim().slice(0, 8000);
    const speakingSummary = (body.speakingSummary ?? "").trim().slice(0, 3000);
    const listeningScoreRaw =
      typeof body.listeningScoreRaw === "number" &&
      Number.isFinite(body.listeningScoreRaw)
        ? Math.min(40, Math.max(0, body.listeningScoreRaw))
        : null;

    const essayWordCount = writingEssay
      ? writingEssay.split(/\s+/).filter(Boolean).length
      : 0;

    if (essayWordCount < 30 && readingAnswers.length < 15) {
      return NextResponse.json(
        {
          error:
            "Isi minimal jawaban Reading atau esai Writing (minimal 30 kata) sebelum menyerahkan Boss Fight.",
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
          { error: "Silakan masuk untuk menyimpan hasil Quarterly Boss Fight." },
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
            "GEMINI_API_KEY belum diatur di .env.local. Tambahkan API key Gemini untuk menilai Quarterly Boss Fight.",
        },
        { status: 503 }
      );
    }

    const prompt = `You are a STRICT Official IELTS Academic Examiner evaluating a Quarterly Boss Fight (Quarter ${quarterNumber} of 8, elapsed ${durationMinutes} minutes).

${memory.systemPromptBlock}

STRICT CALIBRATION RULES (NO SCORE INFLATION):
- More than 2 basic SVA/Article/Tense mistakes per 150 words caps Writing GRA at Band 6.0.
- Mechanical memorized linkers cap Coherence & Cohesion at Band 6.5.
- An essay far under 250 words (current word count: ${essayWordCount}) MUST be penalized on Task Response.
- Round all band scores to .0 or .5.
- Write examiner_feedback_markdown in clean Markdown: explanations & diagnostic plan in Bahasa Indonesia, corrected sentence examples (Asli vs Band 7.0 vs Band 8.0+) in C1 Academic English. Zero emojis.

SUBMISSION DATA:
- Reading Answers:
${readingAnswers || "(Not provided)"}

- Writing Essay (${essayWordCount} words):
${writingEssay || "(Not provided)"}

- Listening Raw Score (out of 40, if Year 2 simulation): ${listeningScoreRaw !== null ? `${listeningScoreRaw}/40` : "N/A (Year 1 45-min exam)"}
- Speaking Self-Transcript / Notes (if Year 2 simulation):
${speakingSummary || "N/A"}

Required examiner_feedback_markdown sections:
### Diagnostik Kesiapan Band 8.0 (Kuartal ${quarterNumber})
### Bedah Kalimat Writing (Asli vs Band 7.0 vs Band 8.0+)
### Prioritas Perbaikan Kuartal Berikutnya`;

    const ai = getGeminiClient();
    let rawText = "";

    try {
      const res = await ai.models.generateContent({
        model: GEMINI_PRO_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: BOSS_FIGHT_SCHEMA,
          temperature: 0.2,
        },
      });
      rawText = res.text?.trim() || "";
    } catch {
      const res = await ai.models.generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: BOSS_FIGHT_SCHEMA,
          temperature: 0.2,
        },
      });
      rawText = res.text?.trim() || "";
    }

    const parsed = JSON.parse(rawText) as {
      estimated_listening?: number | null;
      estimated_reading?: number | null;
      estimated_writing?: number | null;
      estimated_speaking?: number | null;
      overall_estimated_band?: number;
      examiner_feedback_markdown?: string;
    };

    const payload = {
      quarter_number: quarterNumber,
      duration_minutes: durationMinutes,
      estimated_listening:
        quarterNumber >= 5 ? roundOptionalBand(parsed.estimated_listening) : null,
      estimated_reading: roundOptionalBand(parsed.estimated_reading),
      estimated_writing: roundOptionalBand(parsed.estimated_writing),
      estimated_speaking:
        quarterNumber >= 5 ? roundOptionalBand(parsed.estimated_speaking) : null,
      overall_estimated_band: roundBand(parsed.overall_estimated_band),
      examiner_feedback_markdown:
        parsed.examiner_feedback_markdown?.trim() ||
        "Evaluasi Quarterly Boss Fight selesai.",
    };

    let savedId: string | null = null;
    let persisted = false;

    if (supabase && userId) {
      const { data, error } = await supabase
        .from("boss_fight_results")
        .insert({
          user_id: userId,
          ...payload,
        })
        .select("id")
        .single();

      if (!error && data) {
        savedId = data.id;
        persisted = true;
      }
    }

    return NextResponse.json({
      id: savedId,
      persisted,
      ...payload,
    });
  } catch (err) {
    console.error("[/api/boss-fight/evaluate] Error:", err);
    return NextResponse.json(
      { error: "Gagal menilai Quarterly Boss Fight. Coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}

