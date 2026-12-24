export interface SpeakingCueCard {
  id: string;
  phase: 1 | 2 | 3 | 4;
  weekLabel: string;
  title: string;
  prompt: string;
  bulletPoints: string[];
  targetFocusId: string;
}

export interface SpeakingGrammarCorrection {
  category: string;
  original_sentence: string;
  band7_natural: string;
  band8_upgrade: string;
  explanation_id: string;
}

export interface SpeakingCollocationSuggestion {
  collocation: string;
  meaning_id: string;
  example_sentence: string;
}

export interface SpeakingEvaluationResult {
  transcript: string;
  overall_band: number;
  criteria: {
    fluency_coherence: number;
    lexical_resource: number;
    grammatical_range_accuracy: number;
    pronunciation: number;
  };
  summary_id: string;
  grammar_corrections: SpeakingGrammarCorrection[];
  collocation_suggestions: SpeakingCollocationSuggestion[];
  actionable_tip_id: string;
  saved_error_logs?: number;
}

