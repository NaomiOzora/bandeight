import { SKILL_LABELS } from "@/lib/curriculum-metadata";
import { validateInteractiveModule } from "@/lib/study/validate-interactive-module";
import type { CurriculumModule } from "@/types/database";

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function buildModuleExportFilename(
  mod: Pick<CurriculumModule, "title" | "week_number" | "day_of_week">,
  materialIndex?: number
): string {
  const index =
    materialIndex ??
    Math.max(1, (mod.week_number - 1) * 7 + mod.day_of_week);
  const padded = String(index).padStart(3, "0");
  const slug = slugifyTitle(mod.title) || "modul-ielts";
  return `BandEight-Materi-${padded}-${slug}.md`;
}

export function buildModuleExportMarkdown(
  mod: CurriculumModule,
  materialIndex?: number
): string {
  const index =
    materialIndex ??
    Math.max(1, (mod.week_number - 1) * 7 + mod.day_of_week);
  const skillLabel =
    SKILL_LABELS[mod.skill_focus as keyof typeof SKILL_LABELS] ??
    mod.skill_focus;
  const interactive = validateInteractiveModule(mod.content_json);

  const headerLines = [
    `# BandEight — Materi ${index}/730: ${mod.title}`,
    "",
    `- **Fase / Bulan / Minggu:** Fase ${mod.phase} · Bulan ${mod.month_number} · Minggu ${mod.week_number}`,
    `- **Fokus Keterampilan:** ${skillLabel}`,
    `- **Target Skor:** ${interactive?.meta.target_band ?? "IELTS Academic Band 8.0+"}`,
    `- **Level CEFR:** ${interactive?.meta.cefr_level ?? "C1"}`,
    mod.reference_source
      ? `- **Referensi Utama:** ${mod.reference_source}`
      : null,
    "",
    "---",
    "",
  ].filter((line): line is string => line !== null);

  if (!interactive) {
    return [
      ...headerLines,
      "## Materi Inti Pertemuan",
      "",
      mod.content_markdown.trim(),
      "",
    ].join("\n");
  }

  const sections: string[] = [...headerLines];

  // Blok 1: Teori & Mekanisme Bahasa
  sections.push(
    `## Blok 1 — Teori & Mekanisme Bahasa: ${interactive.theory_and_mechanism.heading}`,
    "",
    interactive.theory_and_mechanism.core_explanation_id,
    "",
    `> **Perspektif Penguji IELTS (Examiner Lens):** ${interactive.theory_and_mechanism.ielts_examiner_lens}`,
    "",
    "### Pola Utama (Key Patterns)",
    ""
  );
  for (const kp of interactive.theory_and_mechanism.key_patterns) {
    sections.push(
      `- **${kp.pattern}**`,
      `  - Penjelasan: ${kp.explanation}`,
      `  - Contoh C1/C2: "${kp.example}"`,
      ""
    );
  }

  // Blok 2: Komparasi Band 6.0 vs Band 8.0+
  sections.push("## Blok 2 — Komparasi Band 6.0 vs Band 8.0+", "");
  for (const pair of interactive.band_comparison) {
    sections.push(
      `### ${pair.topic_label}`,
      `- **Band 6.0 (Terlalu Sederhana):** ${pair.band_6_sentence}`,
      `- **Band 8.0+ (Akademik C1/C2):** ${pair.band_8_sentence}`,
      `- **Kenapa Naik ke Band 8.0+:** ${pair.upgrade_notes_id}`,
      ""
    );
  }

  // Blok 3: Jebakan Umum (Common Traps)
  sections.push("## Blok 3 — Jebakan Umum (Common Traps)", "");
  for (const trap of interactive.common_traps) {
    sections.push(
      `### ${trap.trap_title}`,
      `- **Salah:** ${trap.wrong_example}`,
      `- **Benar:** ${trap.correct_example}`,
      `- **Kenapa Sering Salah:** ${trap.why_it_fails_id}`,
      ""
    );
  }

  // Blok 4: Metode Penulisan (Step-by-Step Formula)
  sections.push(
    `## Blok 4 — Metode Penerapan: ${interactive.writing_method.formula_name}`,
    ""
  );
  for (const step of interactive.writing_method.steps) {
    sections.push(
      `### Langkah ${step.step_number}: ${step.step_name}`,
      step.instruction_id,
      step.target_phrases.length > 0
        ? `- **Frasa Target:** ${step.target_phrases.join(" | ")}`
        : "",
      ""
    );
  }

  // Blok 5: Latihan Bertahap & Pembahasan
  sections.push("## Blok 5 — Latihan Bertahap & Studi Kasus", "");
  sections.push("### Level 1 — Recognition Drills", "");
  interactive.interactive_drills.level_1_recognition.forEach((item, idx) => {
    sections.push(
      `${idx + 1}. **Pertanyaan:** ${item.question}`,
      `   - Pilihan: ${item.options.join(" / ")}`,
      `   - **Jawaban Benar:** ${item.correct_answer}`,
      `   - **Pembahasan:** ${item.explanation_id}`,
      ""
    );
  });

  sections.push("### Level 2 — Error Spotting", "");
  interactive.interactive_drills.level_2_error_spotting.forEach((item, idx) => {
    sections.push(
      `${idx + 1}. **Kalimat Bermasalah (${item.error_count} kesalahan):** ${item.faulty_sentence}`,
      `   - Petunjuk: ${item.hints_id}`,
      `   - **Perbaikan Band 8.0+:** ${item.corrected_sentence}`,
      `   - **Alasan:** ${item.explanation_id}`,
      ""
    );
  });

  const l3 = interactive.interactive_drills.level_3_production;
  sections.push(
    "### Level 3 — Tantangan Produksi Mandiri",
    `- **Instruksi:** ${l3.prompt_id}`,
    `- **Target Panjang:** ${l3.min_words}–${l3.max_words} kata`,
    `- **Target Struktur/Kosakata:** ${l3.required_targets.join(", ")}`,
    `- **Fokus Rubrik IELTS:** ${l3.rubric_focus.join(", ")}`,
    ""
  );

  // Blok 6: Model Answer Band 8.5
  sections.push(
    `## Blok 6 — Model Answer (Band ${interactive.model_answer.band_score})`,
    "",
    `> ${interactive.model_answer.paragraph}`,
    "",
    "### Sorotan Fitur Band 8.5",
    ""
  );
  for (const feat of interactive.model_answer.highlighted_features) {
    sections.push(`- **"${feat.phrase}"** — ${feat.reason_id}`);
  }
  sections.push("");

  return sections.join("\n");
}

export function buildNotebookLmVideoPrompt(
  mod: Pick<
    CurriculumModule,
    "title" | "skill_focus" | "phase" | "month_number" | "week_number" | "day_of_week"
  >,
  materialIndex?: number
): string {
  const index =
    materialIndex ??
    Math.max(1, (mod.week_number - 1) * 7 + mod.day_of_week);
  const skillLabel =
    SKILL_LABELS[mod.skill_focus as keyof typeof SKILL_LABELS] ??
    mod.skill_focus;

  return [
    `Buatkan Video Overview pembelajaran berdurasi 5–10 menit dalam Bahasa Indonesia yang jelas, runtut, dan visual untuk materi IELTS Academic Band 8.0+ berikut: "${mod.title}" (Materi ${index}/730, Fokus: ${skillLabel}).`,
    "",
    "Gunakan struktur penyampaian berikut agar saya mudah memahami konteks dan bukan sekadar menghafal teks:",
    "1. Pembuka & Konteks Nyata (1 menit): Jelaskan kenapa topik ini sering menentukan skor Band 8.0+ di ujian IELTS Academic dan berikan ilustrasi/studi kasus nyata kapan pola ini dipakai.",
    "2. Bedah Konsep Inti Secara Visual (2–3 menit): Jelaskan mekanisme bahasa/strategi utama dari sumber dengan bahasa sehari-hari yang mudah dicerna, sambil mempertahankan semua contoh kalimat, kolokasi, dan istilah penting dalam bahasa Inggris akademik C1/C2.",
    "3. Perbandingan Band 6.0 vs Band 8.0+ (2 menit): Sorot secara kontras kalimat biasa (Band 6.0) vs versi upgrade (Band 8.0+) dari modul, lalu jelaskan secara spesifik perubahan apa yang membuat penguji IELTS memberi nilai tinggi.",
    "4. Jebakan Umum & Studi Kasus Error (1–2 menit): Tunjukkan kesalahan paling sering dilakukan peserta IELTS beserta cara menghindarinya secara praktis.",
    "5. Ringkasan Rumus & Latihan Singkat Penutup (1 menit): Rangkum langkah penerapan cepat (formula) dan berikan 1 tantangan singkat di akhir video agar saya bisa langsung mempraktikkannya.",
  ].join("\n");
}

