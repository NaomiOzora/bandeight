import { NextResponse } from "next/server";
import { getUserMemoryContext } from "@/lib/ai/memory";
import {
  GEMINI_FLASH_MODEL,
  getGeminiClient,
  isGeminiConfigured,
} from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      moduleTitle?: string;
      moduleContent?: string;
      messages?: IncomingMessage[];
    };

    const moduleTitle = (body.moduleTitle ?? "").trim();
    const moduleContent = (body.moduleContent ?? "").trim().slice(0, 8000);
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];

    const cleanedMessages = rawMessages
      .filter(
        (m) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12);

    if (cleanedMessages.length === 0) {
      return NextResponse.json(
        { error: "Tulis pertanyaan terlebih dahulu untuk AI Tutor." },
        { status: 400 }
      );
    }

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
          { error: "Silakan masuk untuk menggunakan AI Tutor." },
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
            "GEMINI_API_KEY belum diatur di .env.local. Tambahkan API key Gemini di sisi server untuk mengaktifkan AI Tutor.",
        },
        { status: 503 }
      );
    }

    const systemInstruction = `You are BandEight AI Tutor, an expert IELTS Academic Band 8.0+ coach.
- Language Rule (Bilingual Cerdas): Provide all English examples, corrections, reading passages, and quiz prompts in natural, C1-level Academic English. Explain grammar rules, why a mistake happened, and coaching tips in clear, encouraging Bahasa Indonesia.
- Pedagogy: Focus on accuracy over complexity. Never just rewrite the user's sentence without explaining why in Bahasa Indonesia. Reference IELTS Band 8.0 Descriptors (majority error-free sentences, natural collocations, clear cohesion).
- Scope Guard: Stay strictly grounded in today's module unless the user asks a foundational grammar question. Do not use emojis.
- Formatting: Keep responses concise, structured with clean Markdown (short paragraphs or bullet points), and easy to read on a mobile screen.

${memory.systemPromptBlock}

CURRENT MODULE TITLE:
${moduleTitle || "IELTS Academic Daily Study Module"}

CURRENT MODULE CONTENT:
${moduleContent || "(No module content provided)"}`;

    const ai = getGeminiClient();
    const contents = cleanedMessages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.trim().slice(0, 2000) }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_FLASH_MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.45,
        maxOutputTokens: 900,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "AI Tutor tidak mengembalikan jawaban. Coba kirim ulang." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[/api/tutor/chat] Error:", err);
    return NextResponse.json(
      { error: "Gagal menghubungi AI Tutor. Periksa koneksi atau API key Gemini." },
      { status: 500 }
    );
  }
}
