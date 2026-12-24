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
import type { QuizQuestion } from "@/types/learn";

const QUIZ_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: {
            type: Type.STRING,
            enum: ["multiple_choice", "sentence_correction", "micro_writing"],
          },
          error_category: {
            type: Type.STRING,
            description:
              "Snake_case grammar/lexical category e.g. subject_verb_agreement, articles, tenses, complex_clauses, collocation, cohesion, word_choice",
          },
          prompt_en: {
            type: Type.STRING,
            description:
              "Academic English question prompt, flawed sentence to correct, or micro-writing task.",
          },
          instruction_id: {
            type: Type.STRING,
            description: "Concise instruction in Bahasa Indonesia.",
          },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "Exactly 4 choices for multiple_choice; empty array for sentence_correction or micro_writing.",
          },
          correct_answer: {
            type: Type.STRING,
            description:
              "Exact matching option text for multiple_choice, or an ideal Band 8.0 model sentence for sentence_correction/micro_writing.",
          },
          explanation_id: {
            type: Type.STRING,
            description:
              "Clear explanation in Bahasa Indonesia citing why the Band 8.0 answer is accurate.",
          },
        },
        required: [
          "id",
          "type",
          "error_category",
          "prompt_en",
          "instruction_id",
          "options",
          "correct_answer",
          "explanation_id",
        ],
      },
    },
  },
  required: ["questions"],
};

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      moduleTitle?: string;
      moduleContent?: string;
      skillFocus?: string;
    };

    const moduleTitle = (body.moduleTitle ?? "").trim();
    const moduleContent = (body.moduleContent ?? "").trim().slice(0, 8000);
    const skillFocus = (body.skillFocus ?? "grammar").trim();

    let userId: string | null = null;
    let supabase: Awaited<ReturnType<typeof createClient>> | undefined;

    if (isSupabaseConfigured()) {
      supabase = await createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return NextResponse.json(
          { error: "Silakan masuk untuk membuat kuis sesi ini." },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    const memory = await getUserMemoryContext(userId, supabase);

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum diatur di .env.local. Tambahkan API key Gemini untuk menghasilkan kuis otomatis.",
        },
        { status: 503 }
      );
    }

    const prompt = `Generate a strict IELTS Academic Band 8.0 post-study quiz with EXACTLY 5 questions grounded in today's study module.

${memory.systemPromptBlock}

Composition requirement (exactly 5 questions):
- Q1, Q2, Q3: type = "multiple_choice" (4 clear Academic English options; exactly one option matches correct_answer verbatim).
- Q4: type = "sentence_correction" (present one realistic flawed academic sentence in prompt_en that tests today's rule or the user's top recurring error; options = []; correct_answer = error-free Band 8.0 sentence).
- Q5: type = "micro_writing" (ask the learner to write 1 concise C1 academic sentence applying today's rule or collocation; options = []; correct_answer = strong Band 8.0 model sentence).

Rules:
- All prompts, flawed sentences, options, and model answers MUST be in natural C1 Academic English.
- All instruction_id and explanation_id MUST be in clear, encouraging Bahasa Indonesia.
- Never use emojis.
- Focus on accuracy over complexity.

MODULE TITLE: ${moduleTitle || "IELTS Academic Module"}
SKILL FOCUS: ${skillFocus}
MODULE CONTENT:
${moduleContent}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: QUIZ_RESPONSE_SCHEMA,
        temperature: 0.35,
      },
    });

    const rawText = response.text?.trim() || "";
    const parsed = JSON.parse(rawText) as { questions?: QuizQuestion[] };
    const questions = (parsed.questions ?? []).slice(0, 5).map((q, index) => ({
      id: q.id || `q-${index + 1}`,
      type:
        q.type === "multiple_choice" ||
        q.type === "sentence_correction" ||
        q.type === "micro_writing"
          ? q.type
          : "multiple_choice",
      error_category: (q.error_category || "grammar_accuracy")
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_"),
      prompt_en: q.prompt_en || "",
      instruction_id: q.instruction_id || "Jawab pertanyaan berikut dengan tepat.",
      options:
        q.type === "multiple_choice" && Array.isArray(q.options)
          ? q.options.slice(0, 4)
          : [],
      correct_answer: q.correct_answer || "",
      explanation_id:
        q.explanation_id || "Perhatikan akurasi struktur kalimat akademik.",
    }));

    if (questions.length < 5) {
      return NextResponse.json(
        { error: "Format soal kuis dari Gemini tidak lengkap. Silakan coba lagi." },
        { status: 502 }
      );
    }

    return NextResponse.json({ questions });
  } catch (err) {
    console.error("[/api/quiz/generate] Error:", err);
    return NextResponse.json(
      { error: "Gagal membuat kuis otomatis. Coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}

