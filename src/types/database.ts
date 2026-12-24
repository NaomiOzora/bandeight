import type { InteractiveModuleContent } from "@/types/interactive-module";

export type SkillFocus =
  | "grammar"
  | "listening"
  | "vocabulary"
  | "speaking"
  | "reading"
  | "writing"
  | "review";

export type StudySessionStatus = "in_progress" | "completed" | "abandoned";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: "user" | "admin";
  target_band: number;
  reminder_time: string;
  email_reminder_enabled: boolean;
  current_streak: number;
  longest_streak: number;
  streak_freezes_left: number;
  last_study_date: string | null;
  current_day_index: number;
  ai_calls_today: number;
  ai_calls_date: string;
  created_at: string;
}

export interface CurriculumSyllabus {
  week_number: number;
  phase: 1 | 2 | 3 | 4;
  month_number: number;
  theme_title: string;
  grammar_topic: string;
  vocabulary_topic: string;
  ielts_skill_focus: string;
  primary_book_reference: string;
}

export interface BossFightResult {
  id: string;
  user_id: string;
  quarter_number: number;
  duration_minutes: number;
  estimated_listening: number | null;
  estimated_reading: number | null;
  estimated_writing: number | null;
  estimated_speaking: number | null;
  overall_estimated_band: number;
  examiner_feedback_markdown: string;
  created_at: string;
}

export interface CurriculumModule {
  id: string;
  phase: 1 | 2 | 3 | 4;
  month_number: number;
  week_number: number;
  day_of_week: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  skill_focus: SkillFocus;
  title: string;
  reference_source: string | null;
  content_markdown: string;
  content_json?: InteractiveModuleContent | null;
  created_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  module_id: string | null;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number;
  status: StudySessionStatus;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  session_id: string | null;
  module_id: string | null;
  score: number;
  total_questions: number;
  details_json: unknown;
  created_at: string;
}

export interface ErrorLog {
  id: string;
  user_id: string;
  category: string;
  original_sentence: string;
  corrected_sentence: string;
  explanation_id: string;
  review_stage: 1 | 2 | 3 | 4;
  next_review_at: string;
  created_at: string;
}

export interface AudioOverview {
  id: string;
  user_id: string | null;
  phase: 1 | 2 | 3 | 4;
  title: string;
  description: string | null;
  gdrive_file_id: string;
  duration_label: string | null;
  created_at: string;
}

export interface WeeklyReport {
  id: string;
  user_id: string;
  week_start: string;
  week_end: string;
  total_minutes: number;
  sessions_completed: number;
  average_quiz_score: number | null;
  ai_summary_markdown: string;
  created_at: string;
}

