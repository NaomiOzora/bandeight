import { GoogleGenAI } from "@google/genai";

// Active Google AI Studio Free-Tier models (configurable via env if needed)
export const GEMINI_FLASH_MODEL =
  process.env.GEMINI_FLASH_MODEL?.trim() || "gemini-3.5-flash-lite";
export const GEMINI_PRO_MODEL =
  process.env.GEMINI_PRO_MODEL?.trim() || "gemini-3.5-flash";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi pada environment variable server."
    );
  }
  return new GoogleGenAI({ apiKey });
}
