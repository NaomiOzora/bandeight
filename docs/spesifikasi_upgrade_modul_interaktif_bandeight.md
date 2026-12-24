# BANDEIGHT — Spesifikasi Upgrade Standar Modul Interaktif (6 Blok Wajib)

> **INSTRUKSI UNTUK ANTIGRAVITY (AI CODING AGENT):**
> Baca dokumen ini secara menyeluruh. Tugasmu adalah merombak sistem konten modul belajar di aplikasi **BandEight** (`supabase/seed_curriculum.sql`, generator Gemini untuk Bulan 2–24 / 730 hari, dan halaman frontend `/belajar`) agar **SETIAP** modul belajar memenuhi standar **6 Blok Wajib Interaktif** di bawah ini. Jangan lagi menghasilkan modul teks statis pendek.

---

## 1. Aturan Baku: 6 Blok Wajib di Setiap Modul

Setiap sesi belajar (durasi 15–30 menit, khususnya *Grammar*, *Academic Collocations*, *Reading*, dan *Writing*, serta adaptasi untuk *Listening/Speaking*) **WAJIB** memiliki 6 blok terstruktur berikut:

1. **Teori & Mekanisme Bahasa (`theory_and_mechanism`):** Penjelasan teknis cara kerja materi (pola sintaksis/kolokasi, register akademik, alasan penguji IELTS memberi Band 8.0+ pada rubrik resmi).
2. **Komparasi Band 6.0 vs Band 8.0 (`band_comparison`):** Tabel/kartu berdampingan minimal 3–5 pasang kalimat Band 6.0 (biasa) vs Band 8.0 (upgrade akademik) + penjelasan singkat letak perbedaannya.
3. **Jebakan Umum (`common_traps`):** Daftar kesalahan spesifik yang sering menahan skor di Band 6.5–7.0 (*wrong collocation*, *preposition slip*, *grammar error*) lengkap dengan versi salah (`wrong`) dan benar (`correct`).
4. **Metode Penulisan (`writing_method`):** Kerangka *step-by-step* konkret cara merangkai kalimat atau paragraf (contoh: rumus **PEEL** — *Point, Explanation, Example, Link* atau rumus struktur argumen lain yang relevan).
5. **Latihan Bertahap Interaktif (`interactive_drills`):**
   - **Level 1 — Recognition (`level_1_recognition`):** Soal pilihan ganda / *fill-in-the-blank* langsung di UI dengan validasi & skor instan.
   - **Level 2 — Error Spotting (`level_2_error_spotting`):** Kalimat mengandung 1–2 kesalahan yang harus ditemukan dan diperbaiki user di UI, lalu dicocokkan dengan kunci.
   - **Level 3 — Production (`level_3_production`):** Kotak teks (*textarea*) langsung di tengah halaman belajar (bukan hanya di sidebar AI Tutor) untuk menulis paragraf/respons, dilengkapi tombol **"Nilai Jawaban Saya"** yang memanggil API evaluator dengan **4 kriteria resmi IELTS** (*Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy*).
6. **Model Answer Band 8.5 (`model_answer`):** Kunci jawaban paragraf utuh level Band 8.5+ beserta *breakdown* anotasi (kata/pola mana yang dipakai). **Terkunci (blur/accordion)** sampai user menekan tombol submit di Level 3 atau klik "Buka Model Answer".

---

## 2. Skema JSON Wajib (`InteractiveModuleSchema`)

Simpan konten modul di kolom `content_json` (JSONB di Supabase `curriculum_modules`) atau parse langsung dari struktur berikut. Pastikan TypeScript interface di frontend mengikuti kontrak ini secara ketat:

```typescript
export interface InteractiveModuleContent {
  meta: {
    title: string;
    skill: "grammar" | "vocabulary" | "reading" | "writing" | "listening" | "speaking" | "review";
    target_band: string; // e.g., "8.0+"
    estimated_minutes: number; // 15 - 30
    cefr_level: "B2+" | "C1" | "C2";
  };

  // BLOK 1: Teori & Mekanisme Bahasa
  theory_and_mechanism: {
    heading: string;
    core_explanation_id: string; // Penjelasan teknis mendalam dalam Bahasa Indonesia
    ielts_examiner_lens: string; // Kenapa penguji IELTS memberi Band 8 untuk ini
    key_patterns: {
      pattern: string; // e.g., "Transitive Verb + Academic Noun"
      explanation: string;
      example: string;
    }[];
  };

  // BLOK 2: Komparasi Band 6.0 vs Band 8.0
  band_comparison: {
    topic_label: string;
    band_6_sentence: string;
    band_8_sentence: string;
    upgrade_notes_id: string; // Penjelasan kenapa versi Band 8 lebih unggul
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
    formula_name: string; // e.g., "Rumus PEEL (Point - Explanation - Example - Link)"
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
      required_targets: string[]; // Daftar kata/pola yang wajib muncul
      rubric_focus: string[]; // 4 kriteria IELTS
    };
  };

  // BLOK 6: Model Answer (Band 8.5)
  model_answer: {
    band_score: string; // "8.5"
    paragraph: string;
    highlighted_features: {
      phrase: string;
      reason_id: string;
    }[];
  };
}
```

---

## 3. System Prompt Wajib untuk Generator Gemini (Bulan 2–24 / 730 Hari)

Pasang *System Prompt* ini pada endpoint API yang men-generate modul harian via Gemini (dan aktifkan `responseMimeType: "application/json"`):

```text
You are a Senior IELTS Curriculum Architect and former Cambridge IELTS Examiner (Band 8.0–9.0 specialist).
Your job is to generate a deep, rigorous, interactive self-study lesson in STRICT JSON format matching `InteractiveModuleContent`.

NON-NEGOTIABLE RULES:
1. NEVER output short summaries or shallow bullet lists. Every lesson must be substantial enough for a 15–30 minute focused C1/C2 study session.
2. Explanations (`*_id`) MUST be written in clear, natural, academic Indonesian, while all English examples, drills, and model answers MUST be authentic C1/C2 British/Academic English.
3. Every lesson MUST contain all 6 mandatory blocks:
   - `theory_and_mechanism`: Deep technical explanation + IELTS examiner rubric rationale + at least 3 key patterns.
   - `band_comparison`: Minimum 4 side-by-side Band 6.0 vs Band 8.0 sentence pairs.
   - `common_traps`: Minimum 3 real mistakes Indonesian/L2 learners make that cap them at Band 6.5–7.0.
   - `writing_method`: A concrete step-by-step formula (e.g., PEEL, Problem-Solution, Concession-Refutation) with 4 clear steps.
   - `interactive_drills`:
     * `level_1_recognition`: Minimum 3 MCQ / fill-in-the-blank items with instant explanations.
     * `level_2_error_spotting`: Minimum 2 faulty sentences containing realistic collocation/grammar traps.
     * `level_3_production`: 1 focused writing/production prompt (70–120 words) listing exact target items to include.
   - `model_answer`: 1 complete Band 8.5 model paragraph integrating all target items naturally, with feature annotations.
4. Output ONLY valid JSON. Do not wrap in markdown or add extra commentary.
```

---

## 4. Contoh Gold-Standard JSON (Revisi Modul: *C1 Academic Collocations: Urbanisation & Infrastructure*)

Gunakan data JSON ini sebagai **pengganti langsung** untuk modul Hari 3 (*Academic Collocations: Urbanisation & Infrastructure*) di `supabase/seed_curriculum.sql` dan sebagai acuan kualitas untuk 27 modul Bulan 1 lainnya:

```json
{
  "meta": {
    "title": "C1 Academic Collocations: Urbanisation & Infrastructure",
    "skill": "vocabulary",
    "target_band": "8.0+",
    "estimated_minutes": 25,
    "cefr_level": "C1"
  },
  "theory_and_mechanism": {
    "heading": "Mengapa Natural Collocation Menentukan Skor Band 8.0?",
    "core_explanation_id": "Dalam bahasa Inggris akademik level C1, kata-kata tidak berdiri sendiri melainkan berpasangan secara alami (collocation). Banyak peserta IELTS terjebak di Band 6.5 karena menerjemahkan langsung dari Bahasa Indonesia (misalnya menulis 'give big money' atau 'make traffic smaller'). Secara tata bahasa kalimat tersebut benar, tetapi terdengar tidak alami bagi penutur asli. Hari ini kita membedah dua pola utama: Transitive Verb + Academic Noun (kata kerja transitif + kata benda akademik) dan Adjective + Noun yang khusus digunakan pada topik kebijakan kota dan infrastruktur.",
    "ielts_examiner_lens": "Pada rubrik resmi IELTS Lexical Resource Band 8.0, penguji mencari penggunaan 'uncommon lexical items' dengan kesadaran penuh terhadap gaya bahasa (style) dan pasangan kata (collocation) secara alami, bukan sekadar menjejalkan kata sulit yang tidak tepat konteks.",
    "key_patterns": [
      {
        "pattern": "Transitive Verb + Academic Noun",
        "explanation": "Menggunakan kata kerja spesifik untuk menggantikan kata kerja umum seperti 'make', 'give', atau 'reduce'.",
        "example": "alleviate congestion, exacerbate inequality, pose a challenge"
      },
      {
        "pattern": "Evaluative Adjective + Noun",
        "explanation": "Menambahkan kata sifat akademik yang presisi untuk memperkuat argumen kebijakan.",
        "example": "viable alternative, substantial funding, chronic congestion"
      },
      {
        "pattern": "Fixed Preposition Pairing",
        "explanation": "Memastikan preposisi setelah collocation tidak meleset, karena kesalahan preposisi langsung menurunkan akurasi.",
        "example": "viable alternative TO [noun], allocate funding TO [noun/V-ing]"
      }
    ]
  },
  "band_comparison": [
    {
      "topic_label": "Mengurangi Kemacetan",
      "band_6_sentence": "Building more trains can reduce bad traffic in big cities.",
      "band_8_sentence": "Expanding rail transit can alleviate chronic traffic congestion in metropolitan areas.",
      "upgrade_notes_id": "'reduce bad traffic' diganti menjadi 'alleviate chronic traffic congestion' yang jauh lebih presisi dan akademik."
    },
    {
      "topic_label": "Alternatif Transportasi",
      "band_6_sentence": "Cycling is a good other choice instead of driving cars.",
      "band_8_sentence": "Dedicated cycling infrastructure offers a viable alternative to private car ownership.",
      "upgrade_notes_id": "'good other choice' adalah terjemahan literal; 'viable alternative to' menunjukkan kelayakan praktis."
    },
    {
      "topic_label": "Memperparah Ketimpangan",
      "band_6_sentence": "Expensive housing makes the gap worse between rich and poor people.",
      "band_8_sentence": "Unregulated housing markets tend to exacerbate socio-economic inequality.",
      "upgrade_notes_id": "Kata kerja 'exacerbate' merangkum frasa 'make worse' secara padat dan formal."
    },
    {
      "topic_label": "Tantangan & Pendanaan",
      "band_6_sentence": "Fast population growth gives a big problem to cities, so governments must spend a lot of money on roads.",
      "band_8_sentence": "Rapid population growth poses a significant challenge to municipal planners, requiring governments to allocate substantial funding to preventive maintenance.",
      "upgrade_notes_id": "Menggunakan pasangan kata kerja akademik 'pose a challenge' dan 'allocate funding to'."
    }
  ],
  "common_traps": [
    {
      "trap_title": "Salah Kata Kerja Pasangan ('Give' vs 'Pose')",
      "wrong_example": "Urbanisation gives a significant challenge to local authorities.",
      "correct_example": "Urbanisation poses a significant challenge to local authorities.",
      "why_it_fails_id": "Dalam register akademik, tantangan atau ancaman tidak 'diberikan' (give), melainkan 'ditimbulkan' (pose / present)."
    },
    {
      "trap_title": "Salah Preposisi setelah 'Viable Alternative'",
      "wrong_example": "Electric buses are a viable alternative for petrol vehicles.",
      "correct_example": "Electric buses are a viable alternative to petrol vehicles.",
      "why_it_fails_id": "Kata 'alternative' selalu berpasangan dengan preposisi 'to', bukan 'for' atau 'of'."
    },
    {
      "trap_title": "Menghilangkan Kata 'Congestion' setelah 'Alleviate'",
      "wrong_example": "New highways will alleviate the traffic.",
      "correct_example": "New highways will alleviate traffic congestion.",
      "why_it_fails_id": "'Alleviate' bermakna meringankan sesuatu yang bersifat negatif/masalah (seperti pain, poverty, congestion). 'Traffic' saja bersifat netral."
    }
  ],
  "writing_method": {
    "formula_name": "Rumus PEEL Akademik (Point → Explanation → Solution → Link/Result)",
    "steps": [
      {
        "step_number": 1,
        "step_name": "Point (Pernyataan Masalah Utama)",
        "instruction_id": "Buka paragraf dengan kalimat topik yang menyatakan skala masalah urbanisasi secara tegas.",
        "target_phrases": ["poses a significant challenge"]
      },
      {
        "step_number": 2,
        "step_name": "Explanation (Dampak Jika Dibiarkan)",
        "instruction_id": "Jelaskan konsekuensi sosial atau ekonomi apabila infrastruktur publik tidak dibenahi.",
        "target_phrases": ["exacerbate socio-economic inequality"]
      },
      {
        "step_number": 3,
        "step_name": "Solution (Intervensi Kebijakan)",
        "instruction_id": "Berikan solusi konkret dari pemerintah beserta alternatif transportasinya.",
        "target_phrases": ["allocate substantial funding to", "viable alternative to"]
      },
      {
        "step_number": 4,
        "step_name": "Link / Result (Hasil Akhir)",
        "instruction_id": "Tutup paragraf dengan dampak jangka panjang terhadap kualitas hidup kota.",
        "target_phrases": ["alleviate chronic traffic congestion"]
      }
    ]
  },
  "interactive_drills": {
    "level_1_recognition": [
      {
        "id": "rec_1",
        "type": "fill_blank",
        "question": "Without proper zoning laws, rapid urban sprawl will _______ socio-economic inequality.",
        "options": ["alleviate", "exacerbate", "allocate", "pose"],
        "correct_answer": "exacerbate",
        "explanation_id": "Konteks kalimat menunjukkan dampak negatif yang semakin parah, sehingga kata kerja yang tepat adalah 'exacerbate'."
      },
      {
        "id": "rec_2",
        "type": "mcq",
        "question": "Pilih kalimat dengan pasangan preposisi yang 100% akurat untuk Band 8.0:",
        "options": [
          "High-speed rail offers a viable alternative for short-haul flights.",
          "High-speed rail offers a viable alternative of short-haul flights.",
          "High-speed rail offers a viable alternative to short-haul flights.",
          "High-speed rail offers a viable alternative with short-haul flights."
        ],
        "correct_answer": "High-speed rail offers a viable alternative to short-haul flights.",
        "explanation_id": "'Viable alternative' wajib diikuti oleh preposisi 'to'."
      },
      {
        "id": "rec_3",
        "type": "fill_blank",
        "question": "Aging water pipes _______ a significant challenge to municipal engineers.",
        "options": ["give", "make", "pose", "allocate"],
        "correct_answer": "pose",
        "explanation_id": "Pasangan alami (collocation) untuk 'a significant challenge' adalah kata kerja 'pose'."
      }
    ],
    "level_2_error_spotting": [
      {
        "id": "err_1",
        "faulty_sentence": "The city council must give substantial funding for building a viable alternative of private vehicles.",
        "error_count": 3,
        "hints_id": "Periksa kata kerja sebelum 'funding' dan dua preposisi ('for' dan 'of').",
        "corrected_sentence": "The city council must allocate substantial funding to building a viable alternative to private vehicles.",
        "explanation_id": "'give' diganti 'allocate', 'for' diganti 'to' (allocate funding to), dan 'of' diganti 'to' (viable alternative to)."
      },
      {
        "id": "err_2",
        "faulty_sentence": "Expanding subway lines can alleviate the traffic and reduce the gap worse in megacities.",
        "error_count": 2,
        "hints_id": "Periksa kata benda setelah 'alleviate' dan frasa tidak alami 'reduce the gap worse'.",
        "corrected_sentence": "Expanding subway lines can alleviate traffic congestion and prevent socio-economic inequality from worsening in megacities.",
        "explanation_id": "'alleviate' membutuhkan 'traffic congestion', dan 'reduce the gap worse' secara makna bertabrakan."
      }
    ],
    "level_3_production": {
      "prompt_id": "Tulis 1 paragraf akademik (75–100 kata) tentang solusi kemacetan transportasi kota menggunakan rumus PEEL di atas. Wajib memasukkan minimal 4 dari 5 collocations hari ini tanpa kesalahan subject-verb agreement.",
      "min_words": 75,
      "max_words": 100,
      "required_targets": [
        "alleviate congestion",
        "viable alternative",
        "exacerbate inequality",
        "pose a significant challenge",
        "allocate substantial funding"
      ],
      "rubric_focus": [
        "Task Response",
        "Coherence & Cohesion",
        "Lexical Resource (Natural Collocation)",
        "Grammatical Range & Accuracy (Subject-Verb Agreement)"
      ]
    }
  },
  "model_answer": {
    "band_score": "8.5",
    "paragraph": "Rapid urbanisation poses a significant challenge to municipal planners, particularly in developing megacities. Without timely intervention, inadequate public transit can exacerbate socio-economic inequality by isolating low-income commuters from major employment centres. To address this, governments must allocate substantial funding to modern rail networks, which offer a viable alternative to private car ownership. Ultimately, such long-term investments are essential to alleviate chronic traffic congestion and improve overall urban liveability.",
    "highlighted_features": [
      {
        "phrase": "poses a significant challenge",
        "reason_id": "Membuka paragraf (Point) dengan collocation akademik yang tepat dan subject-verb agreement tunggal ('urbanisation poses')."
      },
      {
        "phrase": "exacerbate socio-economic inequality",
        "reason_id": "Menjelaskan konsekuensi (Explanation) secara padat tanpa kata-kata bertele-tele."
      },
      {
        "phrase": "allocate substantial funding to ... viable alternative to",
        "reason_id": "Menggabungkan dua collocation solusi dengan preposisi 'to' yang 100% akurat."
      },
      {
        "phrase": "alleviate chronic traffic congestion",
        "reason_id": "Menutup paragraf (Link/Result) dengan tambahan modifier 'chronic' untuk nuansa C1/C2."
      }
    ]
  }
}
```

---

## 5. Checklist Implementasi UI & Backend untuk Antigravity

Eksekusi langkah-langkah ini secara berurutan:

1. **Database (`supabase`):**
   - Pastikan tabel `curriculum_modules` memiliki kolom `content_json JSONB` (atau simpan objek `InteractiveModuleContent` di kolom konten yang sudah ada).
   - Upgrade 28 modul harian Bulan 1 di `supabase/seed_curriculum.sql` agar seluruhnya mengikuti skema `InteractiveModuleContent` (gunakan contoh JSON di atas untuk Hari 3).
2. **Gemini Generator API (Bulan 2–24):**
   - Perbarui *system prompt* generator modul harian menggunakan prompt di **Bagian 3** dengan `responseMimeType: "application/json"`.
   - Tambahkan validasi Zod/TypeScript sebelum menyimpan hasil generate ke cache Supabase agar tidak ada modul yang lolos dengan format pendek.
3. **Frontend (`/belajar`):**
   - Ganti tampilan Markdown statis menjadi **Interactive Lesson Stepper (4 Tab / Langkah)**:
     - **Tab 1: Teori & Komparasi** (Render Blok 1 `theory_and_mechanism` + tabel berdampingan Blok 2 `band_comparison` + kartu peringatan Blok 3 `common_traps`).
     - **Tab 2: Metode Penulisan** (Render Blok 4 `writing_method` sebagai kartu langkah bernomor 1–4).
     - **Tab 3: Drill Cepat (Level 1 & 2)** (Render MCQ/Fill-in-the-blank dengan skor instan + kotak perbaikan kalimat *Error Spotting* dengan tombol "Cek Jawaban").
     - **Tab 4: Praktik & Model Band 8.5 (Level 3)** (Render *textarea* dengan penghitung kata real-time, checklist `required_targets` yang otomatis tercentang hijau saat diketik, tombol **"Nilai Paragrafku"** yang memanggil AI Examiner 4 kriteria IELTS, dan panel **Model Answer Band 8.5** yang terbuka setelah submit).