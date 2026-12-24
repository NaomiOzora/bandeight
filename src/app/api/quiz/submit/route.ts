import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import {
  GEMINI_FLASH_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type {
  QuizAnswerInput,
  QuizGradedItem,
  QuizQuestion,
} from "@/types/learn";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const OPEN_GRADING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    evaluations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question_id: { type: Type.STRING },
          is_correct: { type: Type.BOOLEAN },
          corrected_sentence: { type: Type.STRING },
          error_category: { type: Type.STRING },
          explanation_id: { type: Type.STRING },
        },
        required: [
          "question_id",
          "is_correct",
          "corrected_sentence",
          "error_category",
          "explanation_id",
        ],
      },
    },
  },
  required: ["evaluations"],
};

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      sessionId?: string | null;
      moduleId?: string | null;
      moduleTitle?: string;
      questions?: QuizQuestion[];
      answers?: QuizAnswerInput[];
    };

    const questions = Array.isArray(body.questions) ? body.questions : [];
    const answers = Array.isArray(body.answers) ? body.answers : [];

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "Data soal kuis tidak ditemukan." },
        { status: 400 }
      );
    }

    const answerMap = new Map<string, string>();
    for (const a of answers) {
      answerMap.set(a.question_id, (a.user_answer ?? "").trim());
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
          { error: "Silakan masuk untuk menyimpan hasil kuis." },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    // Collect open-ended responses that need semantic IELTS Band 8.0 grading
    const openToGrade: Array<{
      question: QuizQuestion;
      userAnswer: string;
    }> = [];

    for (const q of questions) {
      const userAnswer = answerMap.get(q.id) ?? "";
      if (q.type !== "multiple_choice" && userAnswer.length > 0) {
        if (normalizeText(userAnswer) !== normalizeText(q.correct_answer)) {
          openToGrade.push({ question: q, userAnswer });
        }
      }
    }

    const aiOpenEvaluations = new Map<
      string,
      {
        is_correct: boolean;
        corrected_sentence: string;
        error_category: string;
        explanation_id: string;
      }
    >();

    if (openToGrade.length > 0 && isGeminiConfigured()) {
      try {
        const ai = getGeminiClient();
        const evalPrompt = `You are a strict IELTS Academic Band 8.0 examiner grading short sentence-correction and micro-writing quiz responses.
Rules:
- Mark is_correct = true ONLY if the user's English sentence is grammatically accurate (error-free in subject-verb agreement, articles, tenses, punctuation) AND fulfills the prompt naturally in C1 Academic English.
- Minor valid phrasing variations that remain error-free MUST be accepted as is_correct = true.
- If there is any grammar/article/tense/collocation mistake, mark is_correct = false, provide a natural Band 8.0 corrected_sentence, identify the snake_case error_category, and explain clearly in Bahasa Indonesia why it lost accuracy.
- Never use emojis.

MODULE: ${body.moduleTitle || "IELTS Academic Module"}

ITEMS TO GRADE:
${JSON.stringify(
  openToGrade.map(({ question, userAnswer }) => ({
    question_id: question.id,
    type: question.type,
    prompt_en: question.prompt_en,
    expected_category: question.error_category,
    reference_model_answer: question.correct_answer,
    user_answer: userAnswer,
  }))
)}`;

        const aiRes = await ai.models.generateContent({
          model: GEMINI_FLASH_MODEL,
          contents: evalPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: OPEN_GRADING_SCHEMA,
            temperature: 0.15,
          },
        });

        const parsed = JSON.parse(aiRes.text?.trim() || "{}") as {
          evaluations?: Array<{
            question_id: string;
            is_correct: boolean;
            corrected_sentence: string;
            error_category: string;
            explanation_id: string;
          }>;
        };

        for (const ev of parsed.evaluations ?? []) {
          aiOpenEvaluations.set(ev.question_id, ev);
        }
      } catch (err) {
        console.error("[/api/quiz/submit] Open grading fallback:", err);
      }
    }

    // Build final graded items
    const gradedItems: QuizGradedItem[] = questions.map((q) => {
      const userAnswer = answerMap.get(q.id) ?? "";

      if (q.type === "multiple_choice") {
        const isCorrect =
          userAnswer.length > 0 &&
          normalizeText(userAnswer) === normalizeText(q.correct_answer);

        return {
          question_id: q.id,
          type: q.type,
          error_category: q.error_category || "grammar_accuracy",
          prompt_en: q.prompt_en,
          user_answer: userAnswer || "(Tidak dijawab)",
          corrected_sentence: q.correct_answer,
          is_correct: isCorrect,
          explanation_id: q.explanation_id,
        };
      }

      if (!userAnswer) {
        return {
          question_id: q.id,
          type: q.type,
          error_category: q.error_category || "grammar_accuracy",
          prompt_en: q.prompt_en,
          user_answer: "(Tidak dijawab)",
          corrected_sentence: q.correct_answer,
          is_correct: false,
          explanation_id: `Jawaban belum diisi. ${q.explanation_id}`,
        };
      }

      if (normalizeText(userAnswer) === normalizeText(q.correct_answer)) {
        return {
          question_id: q.id,
          type: q.type,
          error_category: q.error_category || "grammar_accuracy",
          prompt_en: q.prompt_en,
          user_answer: userAnswer,
          corrected_sentence: q.correct_answer,
          is_correct: true,
          explanation_id: q.explanation_id,
        };
      }

      const aiGrade = aiOpenEvaluations.get(q.id);
      if (aiGrade) {
        return {
          question_id: q.id,
          type: q.type,
          error_category: (aiGrade.error_category || q.error_category || "grammar_accuracy")
            .toLowerCase()
            .replace(/[^a-z0-9_]+/g, "_"),
          prompt_en: q.prompt_en,
          user_answer: userAnswer,
          corrected_sentence: aiGrade.corrected_sentence || q.correct_answer,
          is_correct: Boolean(aiGrade.is_correct),
          explanation_id: aiGrade.explanation_id || q.explanation_id,
        };
      }

      return {
        question_id: q.id,
        type: q.type,
        error_category: q.error_category || "grammar_accuracy",
        prompt_en: q.prompt_en,
        user_answer: userAnswer,
        corrected_sentence: q.correct_answer,
        is_correct: false,
        explanation_id: q.explanation_id,
      };
    });

    const score = gradedItems.filter((i) => i.is_correct).length;
    const totalQuestions = gradedItems.length;
    const wrongItems = gradedItems.filter((i) => !i.is_correct);

    let attemptId: string | null = null;
    let savedErrorLogs = 0;
    let persisted = false;
    let isFirstAttempt = true;

    if (supabase && userId) {
      const validSessionId =
        body.sessionId && UUID_REGEX.test(body.sessionId)
          ? body.sessionId
          : null;
      const validModuleId =
        body.moduleId && UUID_REGEX.test(body.moduleId) ? body.moduleId : null;

      // Check whether this learner already submitted a quiz for this module
      // Only the first attempt per module counts toward Rapor Mingguan & cumulative score charts
      if (validModuleId) {
        const { count: priorCount } = await supabase
          .from("quiz_attempts")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("module_id", validModuleId);
        if ((priorCount ?? 0) > 0) {
          isFirstAttempt = false;
        }
      }

      const { data: attemptData, error: attemptError } = await supabase
        .from("quiz_attempts")
        .insert({
          user_id: userId,
          session_id: validSessionId,
          module_id: validModuleId,
          score,
          total_questions: totalQuestions,
          details_json: {
            is_first_attempt: isFirstAttempt,
            items: gradedItems,
          },
        })
        .select("id")
        .single();

      if (!attemptError && attemptData) {
        attemptId = attemptData.id;
        persisted = true;
      }

      if (wrongItems.length > 0) {
        const nextReviewAt = new Date(
          Date.now() + 3 * 24 * 60 * 60 * 1000
        ).toISOString(); // Spaced Repetition Stage 1: +3 days

        const errorRows = wrongItems.map((item) => ({
          user_id: userId,
          category: item.error_category,
          original_sentence:
            item.type === "multiple_choice"
              ? `${item.prompt_en} [Pilihanmu: ${item.user_answer}]`
              : item.user_answer,
          corrected_sentence: item.corrected_sentence,
          explanation_id: item.explanation_id,
          review_stage: 1,
          next_review_at: nextReviewAt,
        }));

        const { data: insertedErrors, error: errorLogInsertError } =
          await supabase.from("error_logs").insert(errorRows).select("id");

        if (!errorLogInsertError && insertedErrors) {
          savedErrorLogs = insertedErrors.length;
        }
      }
    }

    return NextResponse.json({
      attempt_id: attemptId,
      score,
      total_questions: totalQuestions,
      saved_error_logs: savedErrorLogs,
      is_first_attempt: isFirstAttempt,
      persisted,
      items: gradedItems,
    });
  } catch (err) {
    console.error("[/api/quiz/submit] Error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan dan mengoreksi kuis." },
      { status: 500 }
    );
  }
}

