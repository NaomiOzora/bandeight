import type { SkillFocus } from "@/types/database";

export interface PhaseInfo {
  phase: 1 | 2 | 3 | 4;
  label: string;
  monthsLabel: string;
  title: string;
  target: string;
  references: string;
  months: number[];
}

export const PHASES_METADATA: PhaseInfo[] = [
  {
    phase: 1,
    label: "Fase 1",
    monthsLabel: "Bulan 1–6",
    title: "Fondasi Bahasa C1, Bedah Grammar & Immersi",
    target:
      "Menghilangkan kesalahan grammar dasar yang menahan skor di Band 5.5–6.0; membangun kebiasaan input akademik harian.",
    references:
      "Cambridge Grammar for IELTS · English Vocabulary in Use: Advanced · Collins COBUILD Key Words Book 1",
    months: [1, 2, 3, 4, 5, 6],
  },
  {
    phase: 2,
    label: "Fase 2",
    monthsLabel: "Bulan 7–12",
    title: "Bedah Format IELTS Academic & Strategi 4 Skill",
    target:
      "Menguasai seluruh tipe soal IELTS Academic dan pola penilaian resmi (Band Descriptors).",
    references:
      "The Official Cambridge Guide to IELTS · The Key to IELTS Success · Collins Writing & Speaking",
    months: [7, 8, 9, 10, 11, 12],
  },
  {
    phase: 3,
    label: "Fase 3",
    monthsLabel: "Bulan 13–18",
    title: "Produksi Aktif & Eliminasi Error (Band 7.0 ke 8.0)",
    target:
      "Mayoritas kalimat bebas error, kosakata C1 natural, kohesi halus tanpa kata penghubung klise.",
    references:
      "Cambridge Vocabulary for IELTS Advanced · IELTS Common Mistakes (6.0–7.0) · Official Band Descriptors",
    months: [13, 14, 15, 16, 17, 18],
  },
  {
    phase: 4,
    label: "Fase 4",
    monthsLabel: "Bulan 19–24",
    title: "Simulasi Penuh & Presisi Waktu Ujian",
    target:
      "Stabil di 36–38/40 (Band 8.5–9.0) untuk Listening & Reading, serta 7.5–8.0 untuk Writing & Speaking.",
    references:
      "Cambridge IELTS 18, 19, 20 & 21 Academic · British Council & IELTS Ready",
    months: [19, 20, 21, 22, 23, 24],
  },
];

export const MONTH_THEMES: Record<number, string> = {
  1: "SVA, Articles, Tenses & Complex Sentences (28 Hari Penuh)",
  2: "Gerunds, Punctuation, Academic Prepositions & Cohesion",
  3: "Participle Clauses, Quantifiers & Kuartal 1 Boss Fight",
  4: "Conditionals (Type 2, 3, Inversion) & Causal Collocations",
  5: "Modals of Speculation, Hedging & Nominalisation",
  6: "Cleft Sentences, Note-Taking & Ujian Kenaikan Fase 1",
  7: "Reading Architecture (TFNG) & Listening Distractors",
  8: "Matching Headings, Summary Completion & Section 3",
  9: "Listening Section 4, Passage 3 & Kuartal 3 Boss Fight",
  10: "Writing Task 1 Academic (Graphs, Tables, Maps, Processes)",
  11: "Writing Task 2 Blueprint (5 Tipe Esai & Ideation)",
  12: "Speaking Parts 1–3 & Ujian Akhir Tahun 1",
  13: "Eliminasi Band 6.5 Ceilings & Official Band Descriptors",
  14: "Error-Free Clauses, Invisible Cohesion & Task 1 Clinic",
  15: "Argument Depth, Full Speaking & Simulasi Penuh Pertama",
  16: "Mixed Charts, High-Speed Passage 3 & Zero-Slip Listening",
  17: "60-Min Writing Stamina & Personal Error Log Sweep",
  18: "Band 8.0 Rewriting Lab & Ujian Kenaikan Fase 3",
  19: "Cambridge IELTS 18 Academic (Tests 1–4)",
  20: "Cambridge IELTS 19 Academic (Tests 1–4)",
  21: "Cambridge IELTS 20 Academic & Dress Rehearsal #1",
  22: "Cambridge IELTS 21 Academic (Tests 1–4)",
  23: "Targeted Weakness Clinics & 23-Month Error Audit",
  24: "Full Mock Exams, Taper Week & Band 8.0 Graduation",
};

export const DAY_LABELS: Record<number, string> = {
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
  7: "Minggu",
};

export const SKILL_LABELS: Record<SkillFocus, string> = {
  grammar: "Grammar Surgery",
  listening: "Listening & Shadowing",
  vocabulary: "Academic Collocations",
  speaking: "Speaking Spontaneous",
  reading: "Reading & Paraphrasing",
  writing: "Micro-Writing",
  review: "Review & Error Log",
};

