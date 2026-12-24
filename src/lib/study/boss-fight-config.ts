export interface BossFightBlueprint {
  quarterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  unlockWeek: number;
  year: 1 | 2;
  durationMinutes: number;
  title: string;
  scopeDescriptionId: string;
  readingPassageEn: string;
  readingQuestions: string[];
  writingPromptEn: string;
  minWordsTarget: number;
  includeListeningSpeakingNotes: boolean;
}

export function getBossFightBlueprint(
  quarterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
): BossFightBlueprint {
  const isYear2 = quarterNumber >= 5;
  const durationByQuarter: Record<number, number> = {
    1: 45,
    2: 45,
    3: 45,
    4: 45,
    5: 120,
    6: 150,
    7: 165,
    8: 165,
  };

  const titles: Record<number, string> = {
    1: "Quarter 1 Boss Fight — C1 Grammar Foundation Audit",
    2: "Quarter 2 Boss Fight — End of Phase 1 Gate",
    3: "Quarter 3 Boss Fight — Receptive & Analytical Precision",
    4: "Quarter 4 Boss Fight — Year 1 IELTS Academic Milestone",
    5: "Quarter 5 Boss Fight — First Full Year 2 Simulation",
    6: "Quarter 6 Boss Fight — Phase 3 Band 8.0 Readiness Gate",
    7: "Quarter 7 Boss Fight — Full 165-Min Exam Dress Rehearsal",
    8: "Quarter 8 Final Boss Fight — Band 8.0 Graduation Exam",
  };

  return {
    quarterNumber,
    unlockWeek: quarterNumber === 8 ? 104 : quarterNumber * 12,
    year: isYear2 ? 2 : 1,
    durationMinutes: durationByQuarter[quarterNumber] ?? 45,
    title: titles[quarterNumber] ?? `Quarter ${quarterNumber} Boss Fight`,
    scopeDescriptionId: isYear2
      ? "Simulasi penuh Tahun 2 terukur (Listening, Reading, Writing Task 1 & 2, + Speaking Part 1–3) dengan laporan diagnostik kesiapan Band 8.0."
      : "Ujian evaluasi Tahun 1 terukur selama 45 menit: bedah akurasi Grammar/Vocab C1, 1 Reading Passage akademik, dan 1 Esai Writing Task 2 (250+ kata).",
    readingPassageEn:
      "Across major metropolitan economies, policymakers increasingly confront a paradox in urban mobility: although telecommuting reduced peak-hour rail ridership after 2020, private car ownership has rebounded in suburban belts where transit frequencies remain sparse. Economists note that commuters rarely choose transport modes solely by ticket price; reliability, transfer friction, and perceived safety weigh equally heavily. Cities that integrated unified fare systems with dedicated bus lanes and sheltered pedestrian corridors recovered transit patronage far more rapidly than jurisdictions that merely expanded peripheral ring roads.",
    readingQuestions: [
      "1. According to the passage, why has private car ownership rebounded in suburban belts despite telecommuting?",
      "2. TRUE, FALSE, or NOT GIVEN: Ticket price is the primary factor determining commuters' transport choices.",
      "3. Paraphrase in one C1 Academic sentence what distinguished cities that recovered transit patronage quickly.",
    ],
    writingPromptEn: isYear2
      ? "Full Simulation Task 2 (250+ words): Some argue that governments should prioritize funding public infrastructure and healthcare over subsidizing emerging technologies. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples."
      : "Writing Task 2 (250+ words): Many cities invest heavily in expanding highway networks to solve traffic congestion, while others prioritize public rail and cycling infrastructure. Discuss both views and give your own opinion.",
    minWordsTarget: 250,
    includeListeningSpeakingNotes: isYear2,
  };
}

