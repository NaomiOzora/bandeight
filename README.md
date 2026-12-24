<div align="center">

# BandEight

**A calm, editorial-grade 2-year IELTS Academic Band 8.0+ learning platform.**

Built with Next.js 15 App Router, Supabase SSR + Row Level Security, Google Gemini AI, and a strict Warm Editorial design system — engineered for 15-minute daily mastery across desktop, iPhone, and Android (PWA).

[![Live Production](https://img.shields.io/badge/Live-bandeight.vercel.app-2F5D50?style=flat-square)](https://bandeight.vercel.app)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-1C1B19?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%2B_PostgreSQL_%2B_RLS-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Google Gemini](https://img.shields.io/badge/Gemini_AI-Multimodal_%2B_Structured_JSON-4285F4?style=flat-square&logo=google)](https://ai.google.dev)

</div>

---

## Why BandEight?

Most language-learning apps optimize for dopamine notifications instead of **C1/C2 academic rigor**. **BandEight** is built around a different philosophy:

- **24-Month Structured Roadmap (730 Materials · 104 Weeks · 4 Phases)** mapped directly to Cambridge Grammar for IELTS, English Vocabulary in Use (Advanced), Collins IELTS series, and Cambridge IELTS 18–21.
- **Self-Paced Momentum, Daily Streak Discipline:** Progress advances by completed materials (complete 1 or 5 materials in a day — remaining days shrink dynamically from 730), while streaks track daily consistency with 1 weekly Streak Freeze.
- **Zero-Fluff 6-Block Interactive Modules:** Every session combines academic theory, Band 6.0 vs 8.0+ contrast, common traps, step-by-step formulas, interactive drills (Level 1–3), and annotated Band 8.5 model answers — generated once on demand via Gemini Structured Output and permanently cached in PostgreSQL + server memory.
- **Anti-AI-Slop Warm Editorial UI:** Warm Paper (`#FAF8F5`) and Warm Charcoal (`#161614`) surfaces, `Newsreader` editorial serif + `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`), zero neon gradients, zero emoji icons, and native iOS/Android PWA support (`safe-area-inset-bottom`).

---

## Core Features

### 1. Daily Study Room (`/belajar`)
- **15-Minute Anti-Reset Study Timer:** Anchored to a server-persisted `started_at` timestamp (`study_sessions` + `localStorage`) so refreshing or switching devices never resets progress. Includes an early-finish lock confirmation under 15 minutes and a safe **Restart Session** action.
- **4-Tab, 6-Block Interactive Stepper:**
  1. *Teori & Komparasi* (Examiner Lens, Key Patterns, Band 6.0 vs 8.0+ side-by-side)
  2. *Metode Penulisan* (Common Traps + Step-by-Step Writing Formula)
  3. *Drill Cepat* (Level 1 MCQ/Fill-in-the-blank + Level 2 Error Spotting)
  4. *Praktik & Band 8.5* (Level 3 Production Challenge with Strict IELTS Examiner + annotated Band 8.5 Model Answer)
- **Bilingual AI Tutor (Side-by-Side Desktop / Mobile Drawer):** Locked to the active module and injected with the learner's **Top 5 Active Weaknesses** from `error_logs`.
- **Auto-Quiz & Spaced Repetition:** 5-question Gemini Structured JSON quiz scored strictly on the **first attempt** for academic reports, with unlimited practice retries. Every wrong answer is automatically queued into `error_logs` (+3 days Spaced Repetition).
- **1-Click Module Export & NotebookLM Video Workflow:** Export any meeting as a clean 6-block `.md` file and auto-copy a tailored 5–10 minute **Google NotebookLM Video Overview** prompt.
- **Quarterly Boss Fight:** Every 12 weeks, unlocks a timed benchmark evaluation (45 min in Year 1, 120+ min in Year 2) tracked in `boss_fight_results`.

### 2. 2-Year Curriculum Explorer (`/kurikulum`)
- Browse all **4 Phases, 24 Months, and 104 Weeks** with live completion badges, active material highlight, direct jump into `/belajar?moduleId=...`, and per-meeting `.md` / NotebookLM export.

### 3. Hybrid Audio & Zero-Storage Speaking Studio (`/studio`)
- **Google Drive Audio Overview Proxy (`/api/audio/[fileId]`):** Streams `.mp3` files via Google Cloud Service Account (zero token expiry) with full **HTTP `Range` header forwarding** for smooth scrubbing/seeking on iOS Safari and Android Chrome, paired with an editorial player (play/pause, `-15s/+15s`, `1x/1.25x/1.5x`, Media Session API).
- **Zero-Storage Speaking Practice:** Cross-platform `MediaRecorder` (iOS Safari + Android Chrome) for 2-minute IELTS Speaking Part 2 prompts, evaluated directly by Gemini Multimodal (transcript, Band estimate, grammar corrections in Indonesian, C1 collocation upgrades) without storing raw audio files.

### 4. Progress Dashboard & Automated Coaching (`/progres`)
- Real-time **Streak**, **Streak Freeze (1x/week)**, **Remaining Curriculum (`730 - completed`)**, lazy-loaded **Recharts** analytics (weekly minutes, quiz scores, Band Score trajectory), **Personal Error Log** review queue, and **Weekly Report Archive**.
- **Automated Vercel Cron + Resend Emails (`vercel.json`):**
  - `14:00 UTC` (21:00 WIB daily): `/api/cron/daily-reminder` nudges learners who haven't studied yet.
  - `14:30 UTC` (21:30 WIB Sunday): `/api/cron/weekly-report` synthesizes a weekly progress report via Gemini, archives it to `weekly_reports`, and emails it via Resend.

---

## Architecture Overview

```mermaid
flowchart LR
  User["Browser / iPhone & Android PWA"] --> NextApp["Next.js 15 App Router (Vercel)"]
  NextApp --> Middleware["Supabase SSR Middleware (JWT Claims)"]
  NextApp --> Supabase["Supabase PostgreSQL + Auth + RLS"]
  NextApp --> Gemini["Google Gemini API (Structured JSON + Multimodal)"]
  NextApp --> GDrive["Google Drive Service Account (HTTP Range Proxy)"]
  Cron["Vercel Cron (21:00 & 21:30 WIB)"] --> NextApp
  NextApp --> Resend["Resend Transactional Email"]
```

---

## 2-Year Curriculum Roadmap

| Phase | Timeline | Target Band | Focus Areas |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Months 1–6 (Weeks 1–26) | Band 6.5 → 7.0 | Complex grammar accuracy, C1 academic collocations, Part 2 fluency, Listening signposts |
| **Phase 2** | Months 7–12 (Weeks 27–52) | Band 7.0 → 7.5 | Academic Writing Task 1 & 2 cohesion, paraphrasing precision, multi-accent lectures |
| **Phase 3** | Months 13–18 (Weeks 53–78) | Band 7.5 → 8.0 | Nuanced argumentation, C2 lexical flexibility, Speaking Part 3 abstract reasoning |
| **Phase 4** | Months 19–24 (Weeks 79–104) | Band 8.0 → 8.5+ | Full-length timed Cambridge IELTS 18–21 simulations, error elimination, examiner calibration |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, Turbopack), React 19, TypeScript 5.8 |
| **Styling & UI** | Tailwind CSS v4, CSS Design Tokens (Warm Paper / Warm Charcoal), `lucide-react` |
| **Database & Auth** | Supabase (`@supabase/ssr`, PostgreSQL, Row Level Security, Email + Google OAuth) |
| **AI Engine** | `@google/genai` (Gemini Structured JSON Output, Multimodal Speaking, Strict Writing Examiner) |
| **Charts & Markdown** | `recharts` (lazy-loaded via `next/dynamic`), `react-markdown` + `remark-gfm` |
| **Audio Proxy & Email** | Google Drive Service Account (HTTP Range streaming), Resend, Vercel Cron |
| **Deployment** | Vercel Production + PWA (`public/manifest.json`) |

---

## Project Structure

```text
BandEight/
├── public/
│   ├── manifest.json                 # PWA manifest (iOS & Android)
│   └── icons/                        # App & Apple Touch icons
├── src/
│   ├── app/
│   │   ├── belajar/                  # Daily Study Room (+ /learn alias)
│   │   ├── kurikulum/                # 2-Year Curriculum Explorer
│   │   ├── studio/                   # Audio Overview & Speaking Studio
│   │   ├── progres/                  # Progress Dashboard (+ /progress alias)
│   │   ├── login/ & register/        # Warm Editorial Auth pages
│   │   ├── auth/                     # OAuth callback & email confirmation
│   │   └── api/                      # Tutor, Quiz, Sessions, Speaking, Writing, Audio, Export, Cron
│   ├── components/
│   │   ├── layout/                   # Responsive Sidebar + Mobile Bottom Nav + Sticky Header
│   │   ├── learn/                    # 6-Block Stepper, Timer, AI Tutor, Auto-Quiz, Export, Boss Fight
│   │   ├── curriculum/               # Phase/Month/Week Curriculum Explorer
│   │   ├── studio/                   # Editorial Audio Player & Speaking Recorder
│   │   ├── progress/                 # Recharts Analytics, Error Log, Weekly Reports, Settings
│   │   └── theme/                    # Warm Paper / Warm Charcoal Theme Provider
│   ├── lib/
│   │   ├── supabase/                 # Browser, Server, Middleware & Admin clients
│   │   ├── study/                    # Module Loader + Cache, Progression, Export, Validators
│   │   ├── ai/                       # Active Weakness Memory Injector
│   │   ├── gemini.ts                 # Gemini model configuration
│   │   ├── google-drive.ts           # Service Account JWT auth & stream helper
│   │   └── email.ts                  # Resend templates
│   └── types/                        # Database, Interactive Module, Learn & Studio types
├── supabase/
│   ├── schema.sql                    # Core 7 tables, RLS policies & profile trigger
│   ├── seed_curriculum.sql           # Month 1 detailed + Months 2–24 roadmap (128 modules)
│   ├── migration_patch_05.sql        # Syllabus, Boss Fight & profile progression columns
│   ├── seed_syllabus_104.sql         # 104-week reference book mapping
│   └── migration_interactive_modules.sql # content_json JSONB + Gold-Standard seed
└── vercel.json                       # Daily (21:00 WIB) & Weekly (21:30 WIB) Cron schedules
```

---

## Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/NaomiOzora/bandeight.git
cd bandeight
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase publishable (`sb_publishable_...`) or anon key |
| `SUPABASE_SECRET_KEY` | Yes | Server-only service role key (Cron jobs & module cache writes) |
| `NEXT_PUBLIC_SITE_URL` | Yes | App origin (`http://localhost:3000` locally, production URL on Vercel) |
| `GEMINI_API_KEY` | Yes | Google AI Studio API key (server-side only) |
| `RESEND_API_KEY` | Optional | Resend API key for daily reminders & weekly reports |
| `RESEND_FROM_EMAIL` | Optional | Sender address (e.g. `BandEight <onboarding@resend.dev>`) |
| `CRON_SECRET` | Optional | Bearer secret protecting `/api/cron/*` endpoints |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Optional | Single-line JSON or base64 service account key for permanent Drive audio streaming |

### 3. Initialize Supabase Database
Run the SQL scripts in order via the Supabase SQL Editor:
1. `supabase/schema.sql`
2. `supabase/seed_curriculum.sql`
3. `supabase/migration_patch_05.sql`
4. `supabase/seed_syllabus_104.sql`
5. `supabase/migration_interactive_modules.sql`

In **Supabase Dashboard → Authentication → URL Configuration**, add your Site URL and Redirect URLs (`https://your-domain/auth/callback` and `http://localhost:3000/**`).

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Deployment (Vercel)

1. Push this repository to GitHub or deploy via Vercel CLI (`npx vercel deploy --prod`).
2. Add all environment variables above in **Vercel → Project Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain (e.g. `https://bandeight.vercel.app`).
4. `vercel.json` automatically registers the daily reminder (`0 14 * * *`) and weekly report (`30 14 * * 0`) cron jobs.

---

## License

Private personal learning platform & portfolio project by **NaomiOzora**.

