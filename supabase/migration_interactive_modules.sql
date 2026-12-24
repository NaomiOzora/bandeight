-- ============================================================================
-- BandEight — Migration: Interactive 6-Block Modules (content_json JSONB)
-- + Service Role Grants (untuk On-Demand Caching & Vercel Cron Jobs)
-- Aman dijalankan berulang kali (idempotent) di Supabase SQL Editor.
-- ============================================================================

-- 1. Tambah kolom content_json (JSONB) ke curriculum_modules
alter table public.curriculum_modules
  add column if not exists content_json jsonb;

-- 2. Pastikan service_role memiliki akses penuh untuk caching otomatis & cron
grant usage on schema public to authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- 3. Seed langsung Gold-Standard JSON untuk Materi 3 (Minggu 1 · Hari 3)
update public.curriculum_modules
set
  title = 'C1 Academic Collocations: Urbanisation & Infrastructure',
  content_json = $json${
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
    "formula_name": "Rumus PEEL Akademik (Point -> Explanation -> Solution -> Link/Result)",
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
}$json$::jsonb
where phase = 1 and month_number = 1 and week_number = 1 and day_of_week = 3;

