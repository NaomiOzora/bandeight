import type { InteractiveModuleContent } from "@/types/interactive-module";

export const GOLD_STANDARD_MODULES: Record<string, InteractiveModuleContent> = {
  // MATERI 1 (Minggu 1 · Slot 1 · Grammar)
  "1-1": {
    meta: {
      title: "Head Nouns & Subject-Verb Agreement in Complex Clauses",
      skill: "grammar",
      target_band: "8.0+",
      estimated_minutes: 20,
      cefr_level: "C1",
    },
    theory_and_mechanism: {
      heading: "Menemukan Head Noun di Balik Frasa Subjek Akademik yang Panjang",
      core_explanation_id:
        "Di IELTS Academic Writing, kalimat tingkat C1 hampir selalu memakai frasa subjek panjang yang disisipi frasa preposisi ('of...', 'in...', 'combined with...', 'alongside...') atau klausa relatif ('which...'). Kesalahan paling fatal yang menahan skor Grammatical Range & Accuracy di Band 6.0 adalah menyesuaikan kata kerja (verb) dengan kata benda yang paling dekat di depannya, bukan dengan kata benda inti (head noun). Aturan utamanya: coret secara mental seluruh frasa preposisi dan sisipan koma untuk menemukan subjek sejatinya.",
      ielts_examiner_lens:
        "Rubrik resmi IELTS Grammatical Range & Accuracy Band 8.0 mensyaratkan mayoritas kalimat benar-benar bebas error ('majority of sentences are error-free'). Bahkan 3 kesalahan Subject-Verb Agreement dasar dalam esai 250 kata dapat langsung menurunkan skor GRA ke Band 6.0–6.5.",
      key_patterns: [
        {
          pattern: "[Head Noun (Singular)] + of + [Plural Noun] + Singular Verb",
          explanation:
            "Kata benda setelah preposisi 'of' hanyalah penjelas (modifier), bukan subjek utama kalimat.",
          example:
            "The rapid expansion of urban transport networks has reshaped commuter habits.",
        },
        {
          pattern: "A number of + [Plural] + Plural Verb vs The number of + [Plural] + Singular Verb",
          explanation:
            "'A number of' bermakna 'sejumlah/banyak' (jamak), sedangkan 'The number of' merujuk pada 'angka/jumlahnya' (tunggal).",
          example:
            "A growing number of researchers argue this, yet the number of funded studies remains limited.",
        },
        {
          pattern: "[Subject 1], alongside / combined with [Noun 2], + Verb agreeing with Subject 1",
          explanation:
            "Frasa sisipan di antara koma ('alongside', 'as well as', 'combined with') tidak mengubah subjek tunggal menjadi jamak.",
          example:
            "The rise in housing prices, combined with stagnant wages, has delayed homeownership.",
        },
      ],
    },
    band_comparison: [
      {
        topic_label: "Ekspansi Transportasi Kota",
        band_6_sentence:
          "The rapid expansion of urban transport networks have changed how people travel.",
        band_8_sentence:
          "The rapid expansion of urban transport networks has fundamentally reshaped commuter habits.",
        upgrade_notes_id:
          "Subjek intinya adalah 'expansion' (tunggal), bukan 'networks'; kata kerja diperbaiki menjadi 'has reshaped'.",
      },
      {
        topic_label: "Kualitas Layanan Kesehatan",
        band_6_sentence:
          "The quality of public healthcare services in rural districts remain inconsistent.",
        band_8_sentence:
          "The overall quality of public healthcare services across rural districts remains markedly inconsistent.",
        upgrade_notes_id:
          "Head noun 'quality' (tunggal) menuntut kata kerja 'remains', ditambah penanda presisi 'markedly'.",
      },
      {
        topic_label: "Jumlah Peneliti vs Angka Studi",
        band_6_sentence:
          "A growing number of economists thinks that inflation is temporary, while the number of layoffs are increasing.",
        band_8_sentence:
          "A growing number of economists contend that inflationary pressures are temporary, whereas the number of corporate layoffs is rising.",
        upgrade_notes_id:
          "Membedakan secara presisi 'A number of ... contend' (jamak) dan 'the number of ... is rising' (tunggal).",
      },
      {
        topic_label: "Sisipan Frasa Preposisi",
        band_6_sentence:
          "The rise in housing prices, combined with stagnant wages, have made buying homes hard.",
        band_8_sentence:
          "The steady escalation in housing prices, combined with stagnant real wages, has placed homeownership out of reach for young graduates.",
        upgrade_notes_id:
          "Frasa ', combined with stagnant real wages,' adalah sisipan; subjek inti 'escalation' tetap tunggal ('has placed').",
      },
    ],
    common_traps: [
      {
        trap_title: "Terkecoh Kata Benda Jamak Tepat Sebelum Verb",
        wrong_example:
          "The impact of digital platforms on adolescent sleep patterns are widely documented.",
        correct_example:
          "The impact of digital platforms on adolescent sleep patterns is widely documented.",
        why_it_fails_id:
          "Banyak peserta otomatis menulis 'are' karena melihat 'patterns', padahal subjek utamanya adalah 'The impact' (tunggal).",
      },
      {
        trap_title: "Menganggap 'As well as / Along with' Sama dengan 'And'",
        wrong_example:
          "The mayor, along with several senior urban planners, were present at the summit.",
        correct_example:
          "The mayor, along with several senior urban planners, was present at the summit.",
        why_it_fails_id:
          "Hanya konjungsi 'and' yang menggabungkan subjek menjadi jamak; 'along with / as well as' tidak mengubah jumlah subjek utama.",
      },
      {
        trap_title: "Salah Aturan 'Neither ... nor ...'",
        wrong_example:
          "Neither the municipal budget nor the private grants covers the full renovation cost.",
        correct_example:
          "Neither the municipal budget nor the private grants cover the full renovation cost.",
        why_it_fails_id:
          "Pada struktur 'Neither A nor B', kata kerja selalu mengikuti subjek yang paling dekat dengannya ('private grants' = jamak -> 'cover').",
      },
    ],
    writing_method: {
      formula_name: "Metode 4-Langkah Audit Head Noun (Isolasi -> Cek Jumlah -> Pilih Verb -> Uji Makna)",
      steps: [
        {
          step_number: 1,
          step_name: "Isolasi Frasa Subjek",
          instruction_id:
            "Tandai seluruh kata sebelum kata kerja utama, lalu kurung semua frasa preposisi ('of...', 'in...', 'along with...').",
          target_phrases: ["The rapid expansion (of...)", "The quality (of...)"],
        },
        {
          step_number: 2,
          step_name: "Identifikasi Head Noun",
          instruction_id:
            "Tentukan apakah kata benda inti yang tersisa bersifat tunggal (singular/uncountable) atau jamak (plural).",
          target_phrases: ["expansion -> singular", "a number of -> plural", "the number of -> singular"],
        },
        {
          step_number: 3,
          step_name: "Kunci Kata Kerja Utama",
          instruction_id:
            "Pasangkan kata kerja present/perfect ('is/are', 'has/have', 'remains/remain') persis dengan head noun tersebut.",
          target_phrases: ["has reshaped", "remains inconsistent", "contend that"],
        },
        {
          step_number: 4,
          step_name: "Audit Klausa Sekunder",
          instruction_id:
            "Periksa pula kata kerja di dalam klausa relatif ('which', 'that') agar subjek relatifnya konsisten.",
          target_phrases: ["networks that operate", "a policy that prioritises"],
        },
      ],
    },
    interactive_drills: {
      level_1_recognition: [
        {
          id: "m1_rec_1",
          type: "fill_blank",
          question:
            "The rapid expansion of high-speed rail corridors _______ significantly reduced domestic flight demand.",
          options: ["have", "has", "are", "were"],
          correct_answer: "has",
          explanation_id:
            "Head noun subjek adalah 'expansion' (tunggal), bukan 'corridors', sehingga auxiliary verb yang tepat adalah 'has'.",
        },
        {
          id: "m1_rec_2",
          type: "mcq",
          question:
            "Pilih kalimat dengan Subject-Verb Agreement yang 100% akurat untuk Band 8.0:",
          options: [
            "The number of students enrolling in engineering programmes have declined sharply.",
            "A growing number of educators believes that standardised exams limit creativity.",
            "The number of commuters relying on municipal rail has risen steadily since 2021.",
            "The quality of online lectures, alongside digital library resources, remain uneven.",
          ],
          correct_answer:
            "The number of commuters relying on municipal rail has risen steadily since 2021.",
          explanation_id:
            "'The number of ...' selalu diikuti kata kerja tunggal ('has risen'). Opsi lain melanggar aturan head noun.",
        },
        {
          id: "m1_rec_3",
          type: "fill_blank",
          question:
            "Neither the central ministry nor the regional municipalities _______ sufficient reserves to subsidise fuel indefinitely.",
          options: ["possess", "possesses", "has", "is holding"],
          correct_answer: "possess",
          explanation_id:
            "Pada struktur 'Neither A nor B', verb mengikuti subjek terdekat yakni 'regional municipalities' (jamak -> 'possess').",
        },
      ],
      level_2_error_spotting: [
        {
          id: "m1_err_1",
          faulty_sentence:
            "The proliferation of short-form video platforms, combined with algorithmic recommendation feeds, have shortened sustained attention spans.",
          error_count: 1,
          hints_id:
            "Coret frasa 'of short-form video platforms' dan sisipan ', combined with ...,' untuk melihat subjek utamanya.",
          corrected_sentence:
            "The proliferation of short-form video platforms, combined with algorithmic recommendation feeds, has shortened sustained attention spans.",
          explanation_id:
            "Head noun subjek adalah 'proliferation' (tunggal), sehingga 'have shortened' wajib diubah menjadi 'has shortened'.",
        },
        {
          id: "m1_err_2",
          faulty_sentence:
            "A growing number of climate scientists warns that the frequency of extreme heatwaves are accelerating beyond earlier projections.",
          error_count: 2,
          hints_id:
            "Periksa pasangan 'A growing number of ...' dan head noun 'the frequency of ...'.",
          corrected_sentence:
            "A growing number of climate scientists warn that the frequency of extreme heatwaves is accelerating beyond earlier projections.",
          explanation_id:
            "'A growing number of scientists' bersifat jamak ('warn'), sedangkan 'the frequency' bersifat tunggal ('is accelerating').",
        },
      ],
      level_3_production: {
        prompt_id:
          "Tulis 1 paragraf akademik (75–105 kata) tentang dampak pertumbuhan transportasi kota atau layanan publik. Gunakan minimal 3 kalimat bersubjek panjang yang mengandung frasa 'of...', 'the number of...', dan sisipan 'combined with...' dengan 100% akurasi Subject-Verb Agreement.",
        min_words: 75,
        max_words: 105,
        required_targets: [
          "the number of",
          "combined with",
          "has",
          "remains",
        ],
        rubric_focus: [
          "Task Response",
          "Coherence & Cohesion",
          "Lexical Resource",
          "Grammatical Range & Accuracy (100% Subject-Verb Agreement)",
        ],
      },
    },
    model_answer: {
      band_score: "8.5",
      paragraph:
        "The rapid expansion of metropolitan transport networks has fundamentally altered how urban residents commute. Although the number of private vehicles registered in suburban districts remains high, sustained investment in electric rail corridors, combined with integrated fare policies, has encouraged thousands of workers to abandon daily car travel. Meanwhile, a growing number of municipal planners contend that reliable public transit yields broader economic returns than widening congested ring roads.",
      highlighted_features: [
        {
          phrase: "The rapid expansion of metropolitan transport networks has",
          reason_id:
            "Frasa subjek 7 kata dengan head noun tunggal 'expansion' dipasangkan akurat dengan 'has'.",
        },
        {
          phrase: "the number of private vehicles ... remains high",
          reason_id:
            "Pola 'the number of + plural' dikunci dengan kata kerja tunggal 'remains'.",
        },
        {
          phrase: "sustained investment ..., combined with integrated fare policies, has encouraged",
          reason_id:
            "Sisipan koma dengan kata benda jamak 'policies' tidak menjebak verb utama ('has encouraged' tetap tunggal).",
        },
        {
          phrase: "a growing number of municipal planners contend",
          reason_id:
            "Kontras tepat menggunakan 'a growing number of' + kata kerja jamak 'contend'.",
        },
      ],
    },
  },

  // MATERI 2 (Minggu 1 · Slot 2 · Listening & Shadowing)
  "1-2": {
    meta: {
      title: "Shadowing Academic Lectures: Tracking Subject-Verb Signposts",
      skill: "listening",
      target_band: "8.0+",
      estimated_minutes: 20,
      cefr_level: "C1",
    },
    theory_and_mechanism: {
      heading: "Membaca Jeda Napas & Penekanan Kata Kerja pada Kuliah Akademik UK/Australia",
      core_explanation_id:
        "Di IELTS Listening Section 4 dan IELTS Speaking, penutur akademik tidak berbicara dengan nada datar. Ketika mengucapkan subjek yang panjang, mereka selalu memecahnya menjadi 'thought groups' (kelompok jeda napas pendek) lalu menaikkan penekanan tepat pada kata kerja utama (main verb). Mengenali jeda ini membuatmu jauh lebih cepat menangkap inti jawaban di Listening sekaligus mencegah kesalahan grammar saat berbicara spontan.",
      ielts_examiner_lens:
        "Untuk Speaking Pronunciation Band 8.0, penguji menilai penggunaan 'chunking' (pengelompokan frasa) dan penekanan kata kunci (sentence stress) secara konsisten. Di Listening, melacak penekanan verb membantumu tidak terkecoh distractor di tengah kalimat.",
      key_patterns: [
        {
          pattern: "[Long Subject Phrase] / [0.3s Pause] / [STRESSED Main Verb]",
          explanation:
            "Beri jeda napas tipis tepat sebelum kata kerja utama agar pendengar langsung menangkap relasi subjek dan predikat.",
          example:
            "The transition toward renewable energy grids / REQUIRES far more than installing solar panels.",
        },
        {
          pattern: "[Parenthetical Clause] (Lower Pitch, Faster Tempo)",
          explanation:
            "Klausa sisipan ('alongside...', 'in contrast to...') diucapkan dengan nada sedikit lebih rendah sebelum kembali tegas di verb utama.",
          example:
            "The storage capacity of regional batteries, / (alongside aging transmission lines,) / DETERMINES grid stability.",
        },
        {
          pattern: "Contrastive Stress on Signpost Words",
          explanation:
            "Kata penanda kontras ('however', 'yet', 'rather than') selalu ditekan sedikit lebih kuat — di IELTS Listening, jawaban benar sering muncul tepat setelahnya.",
          example:
            "Initial estimates predicted high costs; / YET empirical data / CONFIRMS a rapid decline in battery prices.",
        },
      ],
    },
    band_comparison: [
      {
        topic_label: "Ritme Penyampaian Subjek Panjang",
        band_6_sentence:
          "The transition toward renewable energy grids requires far more than installing solar panels. (Diucapkan datar tanpa jeda atau terputus di tempat salah)",
        band_8_sentence:
          "The transition toward renewable energy grids / REQUIRES / far more than installing solar panels.",
        upgrade_notes_id:
          "Jeda bersih sebelum 'REQUIRES' memperjelas struktur kalimat dan menjaga akurasi akhiran '-s' terdengar jelas.",
      },
      {
        topic_label: "Menandai Sisipan Informasi",
        band_6_sentence:
          "The storage capacity of regional batteries alongside transmission lines determine power.",
        band_8_sentence:
          "The storage capacity of regional batteries, / alongside the modernisation of aging transmission lines, / DETERMINES whether cities can sustain uninterrupted power.",
        upgrade_notes_id:
          "Menurunkan intonasi pada sisipan 'alongside...' membantu otak tetap ingat bahwa subjeknya adalah 'capacity' (tunggal -> 'determines').",
      },
      {
        topic_label: "Menangkap Distractor Listening",
        band_6_sentence:
          "The lecture mentioned solar panels first, so solar panels must be the main answer.",
        band_8_sentence:
          "While solar installation draws public attention, / grid storage CAPACITY / REMAINS the decisive bottleneck.",
        upgrade_notes_id:
          "Di IELTS Listening, kata pertama sering jebakan; fokus pada kata kerja setelah klausa konsesi ('while...').",
      },
    ],
    common_traps: [
      {
        trap_title: "Menelan Akhiran '-s' pada Kata Kerja Tunggal Saat Berbicara Cepat",
        wrong_example:
          "The storage capacity of regional batteries determine whether cities survive.",
        correct_example:
          "The storage capacity of regional batteries determines whether cities can sustain uninterrupted power.",
        why_it_fails_id:
          "Dalam kecepatan bicara normal, penutur Indonesia sering tidak melafalkan bunyi /z/ di akhir 'determines' atau 'requires', yang langsung tercatat sebagai error SVA.",
      },
      {
        trap_title: "Berhenti di Tengah Frasa Kata Benda (Choppy Pausing)",
        wrong_example:
          "The storage / capacity of / regional / batteries determines...",
        correct_example:
          "The storage capacity of regional batteries / determines...",
        why_it_fails_id:
          "Jeda di tengah frasa membuat pendengar sulit memproses makna dan menurunkan skor Fluency & Pronunciation ke Band 6.0.",
      },
      {
        trap_title: "Mengabaikan Kata Transisi Kontras Saat Menyimak",
        wrong_example:
          "Langsung menulis opsi pertama yang terdengar tanpa menunggu akhir kalimat pembicara.",
        correct_example:
          "Menunggu apakah pembicara menyambung dengan 'however', 'actually', atau 'in practice'.",
        why_it_fails_id:
          "IELTS Listening Section 3 & 4 sengaja menaruh meralat/kontras di klausa kedua untuk menguji pemahaman penuh.",
      },
    ],
    writing_method: {
      formula_name: "Protokol Shadowing 4-Tahap (Listen -> Mark Pauses -> Slow Echo -> Natural Speed)",
      steps: [
        {
          step_number: 1,
          step_name: "Active Listening Tanpa Teks (3 Menit)",
          instruction_id:
            "Simak audio kuliah akademik UK/AUS tanpa subtitle. Catat hanya pasangan Subjek Inti + Verb Utama yang kamu tangkap.",
          target_phrases: ["transition -> requires", "capacity -> determines"],
        },
        {
          step_number: 2,
          step_name: "Tandai Jeda Thought Groups (2 Menit)",
          instruction_id:
            "Gunakan tanda garis miring (/) pada skrip untuk menandai batas frasa subjek sebelum kata kerja utama.",
          target_phrases: ["...grids / REQUIRES...", "...lines, / DETERMINES..."],
        },
        {
          step_number: 3,
          step_name: "Slow Shadowing dengan Artikulasi '-s' (5 Menit)",
          instruction_id:
            "Baca bersuara dengan kecepatan 85% sambil memperjelas bunyi akhir '-s' / '-es' dan menurunkan nada pada frasa sisipan.",
          target_phrases: ["requires /z/", "determines /z/", "remains /z/"],
        },
        {
          step_number: 4,
          step_name: "Natural Speed + Parafrase Lisan (5 Menit)",
          instruction_id:
            "Ucapkan ulang inti paragraf dengan kata-katamu sendiri tanpa melihat skrip, sambil mempertahankan ritme jeda yang sama.",
          target_phrases: ["In essence, ...", "What ultimately determines ... is ..."],
        },
      ],
    },
    interactive_drills: {
      level_1_recognition: [
        {
          id: "m2_rec_1",
          type: "mcq",
          question:
            "Di mana letak jeda napas (thought group pause) yang paling alami pada kalimat kuliah berikut?",
          options: [
            "The modernisation of / aging transmission lines determines / grid reliability.",
            "The modernisation of aging transmission lines / DETERMINES grid reliability.",
            "The modernisation / of aging / transmission lines determines grid reliability.",
            "The modernisation of aging transmission / lines determines grid reliability.",
          ],
          correct_answer:
            "The modernisation of aging transmission lines / DETERMINES grid reliability.",
          explanation_id:
            "Jeda napas alami diletakkan tepat di akhir frasa subjek lengkap sebelum kata kerja utama 'DETERMINES'.",
        },
        {
          id: "m2_rec_2",
          type: "fill_blank",
          question:
            "The storage capacity of regional batteries, alongside modernized transmission lines, _______ whether cities sustain uninterrupted power.",
          options: ["determine", "determines", "are determining", "were determined"],
          correct_answer: "determines",
          explanation_id:
            "Subjek utamanya adalah 'capacity' (tunggal), dan bunyi /z/ di akhir 'determines' wajib terdengar jelas saat shadowing.",
        },
        {
          id: "m2_rec_3",
          type: "mcq",
          question:
            "Dalam IELTS Listening Section 4, jika pembicara berkata: 'Early planners expected solar panels to solve shortages; however, grid storage remains the decisive bottleneck', apa jawaban yang tepat untuk pertanyaan 'Main obstacle to reliable renewable power'?",
          options: [
            "Solar panel installation",
            "Early planners' budgets",
            "Grid storage",
            "Public awareness",
          ],
          correct_answer: "Grid storage",
          explanation_id:
            "Penanda kontras 'however' membatalkan ide pertama (distractor) dan mengarahkan langsung ke jawaban inti: 'grid storage'.",
        },
      ],
      level_2_error_spotting: [
        {
          id: "m2_err_1",
          faulty_sentence:
            "The transition toward renewable energy grids require far more than installing solar panels, and battery capacity determine grid resilience.",
          error_count: 2,
          hints_id:
            "Periksa akhiran '-s' pada dua kata kerja utama yang subjeknya tunggal ('transition' dan 'capacity').",
          corrected_sentence:
            "The transition toward renewable energy grids requires far more than installing solar panels, and battery capacity determines grid resilience.",
          explanation_id:
            "Kedua subjek inti ('transition' dan 'capacity') bersifat tunggal sehingga memerlukan 'requires' dan 'determines'.",
        },
        {
          id: "m2_err_2",
          faulty_sentence:
            "Although initial reports was optimistic, the reliability of coastal wind turbines depend heavily on preventive maintenance.",
          error_count: 2,
          hints_id:
            "Cek subjek jamak 'reports' dan subjek tunggal 'the reliability'.",
          corrected_sentence:
            "Although initial reports were optimistic, the reliability of coastal wind turbines depends heavily on preventive maintenance.",
          explanation_id:
            "'reports' jamak -> 'were', sedangkan 'the reliability' tunggal -> 'depends'.",
        },
      ],
      level_3_production: {
        prompt_id:
          "Tulis ulang ringkasan lisan/skrip shadowing singkat (70–95 kata) tentang tantangan transisi energi terbarukan dengan menandai jeda napas memakai '/' sebelum verb utama, serta gunakan kata kerja 'requires', 'determines', dan penanda kontras 'however'.",
        min_words: 70,
        max_words: 95,
        required_targets: ["requires", "determines", "however"],
        rubric_focus: [
          "Task Response",
          "Coherence & Cohesion",
          "Lexical Resource",
          "Grammatical Range & Accuracy",
        ],
      },
    },
    model_answer: {
      band_score: "8.5",
      paragraph:
        "The shift toward renewable energy grids / requires far more than rapid solar deployment. Although falling panel prices have accelerated initial adoption, / however, the storage capacity of regional batteries, alongside modernized transmission lines, / determines whether metropolitan areas can maintain uninterrupted electricity during peak demand. Ultimately, a balanced investment in both generation and grid resilience / remains essential for long-term energy security.",
      highlighted_features: [
        {
          phrase: "The shift toward renewable energy grids / requires",
          reason_id:
            "Menandai thought group secara bersih sebelum kata kerja tunggal 'requires'.",
        },
        {
          phrase: "the storage capacity of regional batteries, alongside ..., / determines",
          reason_id:
            "Memisahkan klausa sisipan agar akurasi 'capacity determines' tetap terkunci.",
        },
        {
          phrase: "a balanced investment ... / remains essential",
          reason_id:
            "Menutup skrip dengan pola head noun tunggal + verb akademik yang tegas.",
        },
      ],
    },
  },

  // MATERI 3 (Minggu 1 · Slot 3 · Vocabulary — Verbatim Gold-Standard dari Spesifikasi User)
  "1-3": {
    meta: {
      title: "C1 Academic Collocations: Urbanisation & Infrastructure",
      skill: "vocabulary",
      target_band: "8.0+",
      estimated_minutes: 25,
      cefr_level: "C1",
    },
    theory_and_mechanism: {
      heading: "Mengapa Natural Collocation Menentukan Skor Band 8.0?",
      core_explanation_id:
        "Dalam bahasa Inggris akademik level C1, kata-kata tidak berdiri sendiri melainkan berpasangan secara alami (collocation). Banyak peserta IELTS terjebak di Band 6.5 karena menerjemahkan langsung dari Bahasa Indonesia (misalnya menulis 'give big money' atau 'make traffic smaller'). Secara tata bahasa kalimat tersebut benar, tetapi terdengar tidak alami bagi penutur asli. Hari ini kita membedah dua pola utama: Transitive Verb + Academic Noun (kata kerja transitif + kata benda akademik) dan Adjective + Noun yang khusus digunakan pada topik kebijakan kota dan infrastruktur.",
      ielts_examiner_lens:
        "Pada rubrik resmi IELTS Lexical Resource Band 8.0, penguji mencari penggunaan 'uncommon lexical items' dengan kesadaran penuh terhadap gaya bahasa (style) dan pasangan kata (collocation) secara alami, bukan sekadar menjejalkan kata sulit yang tidak tepat konteks.",
      key_patterns: [
        {
          pattern: "Transitive Verb + Academic Noun",
          explanation:
            "Menggunakan kata kerja spesifik untuk menggantikan kata kerja umum seperti 'make', 'give', atau 'reduce'.",
          example: "alleviate congestion, exacerbate inequality, pose a challenge",
        },
        {
          pattern: "Evaluative Adjective + Noun",
          explanation:
            "Menambahkan kata sifat akademik yang presisi untuk memperkuat argumen kebijakan.",
          example: "viable alternative, substantial funding, chronic congestion",
        },
        {
          pattern: "Fixed Preposition Pairing",
          explanation:
            "Memastikan preposisi setelah collocation tidak meleset, karena kesalahan preposisi langsung menurunkan akurasi.",
          example: "viable alternative TO [noun], allocate funding TO [noun/V-ing]",
        },
      ],
    },
    band_comparison: [
      {
        topic_label: "Mengurangi Kemacetan",
        band_6_sentence:
          "Building more trains can reduce bad traffic in big cities.",
        band_8_sentence:
          "Expanding rail transit can alleviate chronic traffic congestion in metropolitan areas.",
        upgrade_notes_id:
          "'reduce bad traffic' diganti menjadi 'alleviate chronic traffic congestion' yang jauh lebih presisi dan akademik.",
      },
      {
        topic_label: "Alternatif Transportasi",
        band_6_sentence:
          "Cycling is a good other choice instead of driving cars.",
        band_8_sentence:
          "Dedicated cycling infrastructure offers a viable alternative to private car ownership.",
        upgrade_notes_id:
          "'good other choice' adalah terjemahan literal; 'viable alternative to' menunjukkan kelayakan praktis.",
      },
      {
        topic_label: "Memperparah Ketimpangan",
        band_6_sentence:
          "Expensive housing makes the gap worse between rich and poor people.",
        band_8_sentence:
          "Unregulated housing markets tend to exacerbate socio-economic inequality.",
        upgrade_notes_id:
          "Kata kerja 'exacerbate' merangkum frasa 'make worse' secara padat dan formal.",
      },
      {
        topic_label: "Tantangan & Pendanaan",
        band_6_sentence:
          "Fast population growth gives a big problem to cities, so governments must spend a lot of money on roads.",
        band_8_sentence:
          "Rapid population growth poses a significant challenge to municipal planners, requiring governments to allocate substantial funding to preventive maintenance.",
        upgrade_notes_id:
          "Menggunakan pasangan kata kerja akademik 'pose a challenge' dan 'allocate funding to'.",
      },
    ],
    common_traps: [
      {
        trap_title: "Salah Kata Kerja Pasangan ('Give' vs 'Pose')",
        wrong_example:
          "Urbanisation gives a significant challenge to local authorities.",
        correct_example:
          "Urbanisation poses a significant challenge to local authorities.",
        why_it_fails_id:
          "Dalam register akademik, tantangan atau ancaman tidak 'diberikan' (give), melainkan 'ditimbulkan' (pose / present).",
      },
      {
        trap_title: "Salah Preposisi setelah 'Viable Alternative'",
        wrong_example:
          "Electric buses are a viable alternative for petrol vehicles.",
        correct_example:
          "Electric buses are a viable alternative to petrol vehicles.",
        why_it_fails_id:
          "Kata 'alternative' selalu berpasangan dengan preposisi 'to', bukan 'for' atau 'of'.",
      },
      {
        trap_title: "Menghilangkan Kata 'Congestion' setelah 'Alleviate'",
        wrong_example: "New highways will alleviate the traffic.",
        correct_example: "New highways will alleviate traffic congestion.",
        why_it_fails_id:
          "'Alleviate' bermakna meringankan sesuatu yang bersifat negatif/masalah (seperti pain, poverty, congestion). 'Traffic' saja bersifat netral.",
      },
    ],
    writing_method: {
      formula_name:
        "Rumus PEEL Akademik (Point -> Explanation -> Solution -> Link/Result)",
      steps: [
        {
          step_number: 1,
          step_name: "Point (Pernyataan Masalah Utama)",
          instruction_id:
            "Buka paragraf dengan kalimat topik yang menyatakan skala masalah urbanisasi secara tegas.",
          target_phrases: ["poses a significant challenge"],
        },
        {
          step_number: 2,
          step_name: "Explanation (Dampak Jika Dibiarkan)",
          instruction_id:
            "Jelaskan konsekuensi sosial atau ekonomi apabila infrastruktur publik tidak dibenahi.",
          target_phrases: ["exacerbate socio-economic inequality"],
        },
        {
          step_number: 3,
          step_name: "Solution (Intervensi Kebijakan)",
          instruction_id:
            "Berikan solusi konkret dari pemerintah beserta alternatif transportasinya.",
          target_phrases: [
            "allocate substantial funding to",
            "viable alternative to",
          ],
        },
        {
          step_number: 4,
          step_name: "Link / Result (Hasil Akhir)",
          instruction_id:
            "Tutup paragraf dengan dampak jangka panjang terhadap kualitas hidup kota.",
          target_phrases: ["alleviate chronic traffic congestion"],
        },
      ],
    },
    interactive_drills: {
      level_1_recognition: [
        {
          id: "rec_1",
          type: "fill_blank",
          question:
            "Without proper zoning laws, rapid urban sprawl will _______ socio-economic inequality.",
          options: ["alleviate", "exacerbate", "allocate", "pose"],
          correct_answer: "exacerbate",
          explanation_id:
            "Konteks kalimat menunjukkan dampak negatif yang semakin parah, sehingga kata kerja yang tepat adalah 'exacerbate'.",
        },
        {
          id: "rec_2",
          type: "mcq",
          question:
            "Pilih kalimat dengan pasangan preposisi yang 100% akurat untuk Band 8.0:",
          options: [
            "High-speed rail offers a viable alternative for short-haul flights.",
            "High-speed rail offers a viable alternative of short-haul flights.",
            "High-speed rail offers a viable alternative to short-haul flights.",
            "High-speed rail offers a viable alternative with short-haul flights.",
          ],
          correct_answer:
            "High-speed rail offers a viable alternative to short-haul flights.",
          explanation_id:
            "'Viable alternative' wajib diikuti oleh preposisi 'to'.",
        },
        {
          id: "rec_3",
          type: "fill_blank",
          question:
            "Aging water pipes _______ a significant challenge to municipal engineers.",
          options: ["give", "make", "pose", "allocate"],
          correct_answer: "pose",
          explanation_id:
            "Pasangan alami (collocation) untuk 'a significant challenge' adalah kata kerja 'pose'.",
        },
      ],
      level_2_error_spotting: [
        {
          id: "err_1",
          faulty_sentence:
            "The city council must give substantial funding for building a viable alternative of private vehicles.",
          error_count: 3,
          hints_id:
            "Periksa kata kerja sebelum 'funding' dan dua preposisi ('for' dan 'of').",
          corrected_sentence:
            "The city council must allocate substantial funding to building a viable alternative to private vehicles.",
          explanation_id:
            "'give' diganti 'allocate', 'for' diganti 'to' (allocate funding to), dan 'of' diganti 'to' (viable alternative to).",
        },
        {
          id: "err_2",
          faulty_sentence:
            "Expanding subway lines can alleviate the traffic and reduce the gap worse in megacities.",
          error_count: 2,
          hints_id:
            "Periksa kata benda setelah 'alleviate' dan frasa tidak alami 'reduce the gap worse'.",
          corrected_sentence:
            "Expanding subway lines can alleviate traffic congestion and prevent socio-economic inequality from worsening in megacities.",
          explanation_id:
            "'alleviate' membutuhkan 'traffic congestion', dan 'reduce the gap worse' secara makna bertabrakan.",
        },
      ],
      level_3_production: {
        prompt_id:
          "Tulis 1 paragraf akademik (75–100 kata) tentang solusi kemacetan transportasi kota menggunakan rumus PEEL di atas. Wajib memasukkan minimal 4 dari 5 collocations hari ini tanpa kesalahan subject-verb agreement.",
        min_words: 75,
        max_words: 100,
        required_targets: [
          "alleviate congestion",
          "viable alternative",
          "exacerbate inequality",
          "pose a significant challenge",
          "allocate substantial funding",
        ],
        rubric_focus: [
          "Task Response",
          "Coherence & Cohesion",
          "Lexical Resource (Natural Collocation)",
          "Grammatical Range & Accuracy (Subject-Verb Agreement)",
        ],
      },
    },
    model_answer: {
      band_score: "8.5",
      paragraph:
        "Rapid urbanisation poses a significant challenge to municipal planners, particularly in developing megacities. Without timely intervention, inadequate public transit can exacerbate socio-economic inequality by isolating low-income commuters from major employment centres. To address this, governments must allocate substantial funding to modern rail networks, which offer a viable alternative to private car ownership. Ultimately, such long-term investments are essential to alleviate chronic traffic congestion and improve overall urban liveability.",
      highlighted_features: [
        {
          phrase: "poses a significant challenge",
          reason_id:
            "Membuka paragraf (Point) dengan collocation akademik yang tepat dan subject-verb agreement tunggal ('urbanisation poses').",
        },
        {
          phrase: "exacerbate socio-economic inequality",
          reason_id:
            "Menjelaskan konsekuensi (Explanation) secara padat tanpa kata-kata bertele-tele.",
        },
        {
          phrase: "allocate substantial funding to ... viable alternative to",
          reason_id:
            "Menggabungkan dua collocation solusi dengan preposisi 'to' yang 100% akurat.",
        },
        {
          phrase: "alleviate chronic traffic congestion",
          reason_id:
            "Menutup paragraf (Link/Result) dengan tambahan modifier 'chronic' untuk nuansa C1/C2.",
        },
      ],
    },
  },
};

export function getGoldStandardModule(
  weekNumber: number,
  dayOfWeek: number
): InteractiveModuleContent | null {
  return GOLD_STANDARD_MODULES[`${weekNumber}-${dayOfWeek}`] ?? null;
}

