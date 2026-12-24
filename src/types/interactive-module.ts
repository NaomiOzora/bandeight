export type InteractiveSkillType =
  | "grammar"
  | "vocabulary"
  | "reading"
  | "writing"
  | "listening"
  | "speaking"
  | "review";

export interface InteractiveModuleContent {
  meta: {
    title: string;
    skill: InteractiveSkillType;
    target_band: string; // e.g., "8.0+"
    estimated_minutes: number; // 15 - 30
    cefr_level: "B2+" | "C1" | "C2";
  };

  // BLOK 1: Teori & Mekanisme Bahasa
  theory_and_mechanism: {
    heading: string;
    core_explanation_id: string;
    ielts_examiner_lens: string;
    key_patterns: {
      pattern: string;
      explanation: string;
      example: string;
    }[];
  };

  // BLOK 2: Komparasi Band 6.0 vs Band 8.0
  band_comparison: {
    topic_label: string;
    band_6_sentence: string;
    band_8_sentence: string;
    upgrade_notes_id: string;
  }[];

  // BLOK 3: Jebakan Umum (Common Traps)
  common_traps: {
    trap_title: string;
    wrong_example: string;
    correct_example: string;
    why_it_fails_id: string;
  }[];

  // BLOK 4: Metode Penulisan (Step-by-Step Formula)
  writing_method: {
    formula_name: string;
    steps: {
      step_number: number;
      step_name: string;
      instruction_id: string;
      target_phrases: string[];
    }[];
  };

  // BLOK 5: Latihan Bertahap Interaktif
  interactive_drills: {
    level_1_recognition: {
      id: string;
      type: "mcq" | "fill_blank";
      question: string;
      options: string[];
      correct_answer: string;
      explanation_id: string;
    }[];

    level_2_error_spotting: {
      id: string;
      faulty_sentence: string;
      error_count: number;
      hints_id: string;
      corrected_sentence: string;
      explanation_id: string;
    }[];

    level_3_production: {
      prompt_id: string;
      min_words: number;
      max_words: number;
      required_targets: string[];
      rubric_focus: string[];
    };
  };

  // BLOK 6: Model Answer (Band 8.5)
  model_answer: {
    band_score: string; // e.g., "8.5"
    paragraph: string;
    highlighted_features: {
      phrase: string;
      reason_id: string;
    }[];
  };
}

