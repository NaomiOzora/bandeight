/**
 * One-shot batch generator to pre-populate all 28 Month 1 modules in
 * public.curriculum_modules.content_json using Gemini 3.5 Strict JSON.
 *
 * Prasyarat:
 * 1. Jalankan supabase/migration_interactive_modules.sql di Supabase SQL Editor.
 * 2. Pastikan .env.local berisi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, GEMINI_API_KEY.
 *
 * Cara jalankan:
 *   node scripts/seed-month1-interactive.mjs
 */

import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

function loadEnvLocal() {
  const env = {};
  const lines = fs.readFileSync(".env.local", "utf8").split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx > 0) env[t.slice(0, idx).trim()] = t.slice(idx + 1).trim();
  }
  return env;
}

const SYSTEM_PROMPT = `You are a Senior IELTS Curriculum Architect and former Cambridge IELTS Examiner (Band 8.0–9.0 specialist).
Generate a deep, rigorous, interactive self-study lesson in STRICT JSON matching InteractiveModuleContent:
- meta: { title, skill, target_band, estimated_minutes, cefr_level }
- theory_and_mechanism: { heading, core_explanation_id, ielts_examiner_lens, key_patterns: [{ pattern, explanation, example }] (min 3) }
- band_comparison: [{ topic_label, band_6_sentence, band_8_sentence, upgrade_notes_id }] (min 4)
- common_traps: [{ trap_title, wrong_example, correct_example, why_it_fails_id }] (min 3)
- writing_method: { formula_name, steps: [{ step_number, step_name, instruction_id, target_phrases }] (4 steps) }
- interactive_drills: {
    level_1_recognition: [{ id, type ("mcq"|"fill_blank"), question, options (4), correct_answer, explanation_id }] (min 3),
    level_2_error_spotting: [{ id, faulty_sentence, error_count, hints_id, corrected_sentence, explanation_id }] (min 2),
    level_3_production: { prompt_id, min_words, max_words, required_targets (3-5), rubric_focus (4 IELTS criteria) }
  }
- model_answer: { band_score ("8.5"), paragraph, highlighted_features: [{ phrase, reason_id }] (min 3) }
Rules: Clear academic Indonesian for *_id fields; authentic C1/C2 British/Academic English for all examples, drills, and model answers. Zero emojis. Output ONLY valid JSON.`;

function isValidInteractive(obj) {
  return Boolean(
    obj &&
      obj.meta?.title &&
      obj.theory_and_mechanism?.key_patterns?.length >= 2 &&
      obj.band_comparison?.length >= 3 &&
      obj.common_traps?.length >= 2 &&
      obj.writing_method?.steps?.length >= 3 &&
      obj.interactive_drills?.level_1_recognition?.length >= 2 &&
      obj.interactive_drills?.level_2_error_spotting?.length >= 1 &&
      obj.interactive_drills?.level_3_production?.prompt_id &&
      obj.model_answer?.paragraph
  );
}

async function main() {
  const env = loadEnvLocal();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const model = env.GEMINI_PRO_MODEL || "gemini-3.5-flash";

  const { data: rows, error } = await supabase
    .from("curriculum_modules")
    .select("*")
    .eq("month_number", 1)
    .order("week_number", { ascending: true })
    .order("day_of_week", { ascending: true });

  if (error) {
    console.error("Gagal membaca curriculum_modules:", error.message);
    process.exit(1);
  }

  let updated = 0;
  let skipped = 0;

  for (const row of rows ?? []) {
    if (isValidInteractive(row.content_json)) {
      skipped++;
      continue;
    }

    console.log(
      `Generating W${row.week_number} D${row.day_of_week} (${row.skill_focus}): ${row.title}...`
    );

    const res = await ai.models.generateContent({
      model,
      contents: `Generate InteractiveModuleContent JSON for:\nTitle: ${row.title}\nSkill: ${row.skill_focus}\nReference: ${row.reference_source || "Cambridge IELTS"}\nOutline:\n${row.content_markdown}`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.35,
        maxOutputTokens: 4096,
      },
    });

    const parsed = JSON.parse(res.text?.trim() || "{}");
    if (!isValidInteractive(parsed)) {
      console.warn(`  -> Skipped (output tidak memenuhi validasi 6 blok)`);
      continue;
    }

    const { error: upErr } = await supabase
      .from("curriculum_modules")
      .update({ content_json: parsed })
      .eq("id", row.id);

    if (upErr) {
      console.error(`  -> Update error:`, upErr.message);
    } else {
      updated++;
      console.log(`  -> Cached to content_json OK`);
    }

    // Gentle pacing for Free-Tier RPM
    await new Promise((r) => setTimeout(r, 2500));
  }

  console.log(`Selesai! Updated: ${updated}, Skipped (already cached): ${skipped}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

