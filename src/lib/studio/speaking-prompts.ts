import type { CurriculumModule } from "@/types/database";
import type { SpeakingCueCard } from "@/types/studio";

export const SPEAKING_CUE_CARDS: SpeakingCueCard[] = [
  {
    id: "w1-urban-change",
    phase: 1,
    weekLabel: "Minggu 1 · Urbanisation & SVA",
    title: "Describe a Positive Change in Your City",
    prompt:
      "Describe a positive change that has taken place in your city or neighborhood.",
    bulletPoints: [
      "what the change is",
      "when and why it happened",
      "how local residents responded to it",
      "and explain why you consider it a positive development.",
    ],
    targetFocusId:
      "Fokus Minggu 1: Jaga akurasi Subject-Verb Agreement pada frasa subjek panjang dan gunakan kolokasi seperti viable alternative atau alleviate congestion.",
  },
  {
    id: "w2-skill-perspective",
    phase: 1,
    weekLabel: "Minggu 2 · Education & Articles",
    title: "Describe a Subject or Skill That Changed Your Perspective",
    prompt:
      "Describe a subject or practical skill you learned that changed the way you think.",
    bulletPoints: [
      "what the subject or skill was",
      "how you learned it",
      "what difficulties you encountered at first",
      "and explain how it changed your perspective.",
    ],
    targetFocusId:
      "Fokus Minggu 2: Perhatikan penggunaan artikel (a/an/the/zero article) pada kata benda tunggal maupun konsep abstrak (education, research, experience).",
  },
  {
    id: "w3-tech-work",
    phase: 1,
    weekLabel: "Minggu 3 · Technology & Tenses",
    title: "Describe a Technology That Changed How People Work",
    prompt:
      "Describe a piece of technology that has significantly changed how people work in your field or country.",
    bulletPoints: [
      "what the technology is",
      "how people used to work before it existed",
      "how it has changed daily routines",
      "and explain whether its impact has been mostly positive or negative.",
    ],
    targetFocusId:
      "Fokus Minggu 3: Latih perpindahan 3 tense secara konsisten: masa lalu (Past Simple/used to), dampak hingga sekarang (Present Perfect), dan evaluasi saat ini (Present Simple).",
  },
  {
    id: "w4-env-policy",
    phase: 1,
    weekLabel: "Minggu 4 · Environment & Complex Clauses",
    title: "Describe an Environmental Initiative Worth Expanding",
    prompt:
      "Describe an environmental initiative or policy you believe should be expanded globally.",
    bulletPoints: [
      "what the initiative involves",
      "where it has been implemented",
      "what challenges it faces",
      "and explain why expanding it would bring lasting benefits.",
    ],
    targetFocusId:
      "Fokus Minggu 4: Sisipkan minimal 2 kalimat kontras (While..., ... / Despite..., ...) secara natural tanpa jeda menghafal.",
  },
];

export function resolveSpeakingCueCard(
  activeModule: CurriculumModule | null
): SpeakingCueCard {
  if (!activeModule) return SPEAKING_CUE_CARDS[0];

  const weekIdx = ((Math.max(1, activeModule.week_number) - 1) % SPEAKING_CUE_CARDS.length);
  return SPEAKING_CUE_CARDS[weekIdx] ?? SPEAKING_CUE_CARDS[0];
}

