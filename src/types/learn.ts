export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export type QuizQuestionType =
  | "multiple_choice"
  | "sentence_correction"
  | "micro_writing";

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  error_category: string;
  prompt_en: string;
  instruction_id: string;
  options: string[];
  correct_answer: string;
  explanation_id: string;
}

export interface QuizAnswerInput {
  question_id: string;
  user_answer: string;
}

export interface QuizGradedItem {
  question_id: string;
  type: QuizQuestionType;
  error_category: string;
  prompt_en: string;
  user_answer: string;
  corrected_sentence: string;
  is_correct: boolean;
  explanation_id: string;
}

export interface QuizSubmitResponse {
  attempt_id: string | null;
  score: number;
  total_questions: number;
  saved_error_logs: number;
  is_first_attempt: boolean;
  persisted: boolean;
  items: QuizGradedItem[];
}

export interface StoredActiveSession {
  sessionId: string | null;
  moduleId: string;
  startedAt: string; // ISO timestamp
  targetSeconds: number;
}

