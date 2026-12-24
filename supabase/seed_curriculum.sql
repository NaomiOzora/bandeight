-- ============================================================================
-- BandEight — Seed Kurikulum 2 Tahun (IELTS Academic Band 8.0)
--
-- Struktur:
--   - Bulan 1 (Minggu 1–4): 28 modul harian penuh (rotasi Senin–Minggu)
--     mengacu pada Fase 1 di docs/03_CURRICULUM_2_YEARS.md.
--   - Bulan 2–24 (Minggu 5–104): 100 modul kerangka mingguan (13 minggu/kuartal)
--     agar seluruh peta jalan 24 bulan / 4 fase langsung dapat dijelajahi.
--
-- Idempotent: aman dijalankan berulang kali berkat ON CONFLICT DO UPDATE.
-- ============================================================================

insert into public.curriculum_modules (
  phase,
  month_number,
  week_number,
  day_of_week,
  skill_focus,
  title,
  reference_source,
  content_markdown
)
values

-- ============================================================================
-- BULAN 1 · MINGGU 1 (Subject-Verb Agreement in Complex Academic Sentences)
-- ============================================================================

(1, 1, 1, 1, 'grammar',
 'Head Nouns & Subject-Verb Agreement in Complex Clauses',
 'Cambridge Grammar for IELTS — Unit 1 (Present Tenses & Agreement)',
 $$## Grammar Surgery (15 Menit)

### Core Principle (English)
In IELTS Academic Writing, a long prepositional phrase or relative clause often separates the **head noun** from its main verb. Always locate the true grammatical subject before choosing singular or plural agreement.

- **Incorrect:** *The rapid expansion of urban transport networks **have** reshaped commuter habits.*
- **Band 8.0:** *The rapid **expansion** of urban transport networks **has** reshaped commuter habits.*
- **Incorrect:** *A growing number of researchers **argues** that remote work reduces productivity.*
- **Band 8.0:** *A growing **number** of researchers **argue** that remote work reduces productivity.* (Compare: ***The** number of remote workers **is** rising.*)

### Catatan Bahasa Indonesia
Subjek inti (*head noun*) tidak pernah berada di dalam frasa preposisi seperti *of...*, *with...*, *along with...*, atau *as well as...*. Coret mental frasa tengahnya terlebih dahulu untuk melihat apakah subjek aslinya tunggal atau jamak.

### Latihan 10 Menit
Perbaiki dan tulis ulang 3 kalimat berikut dengan subjek kompleks yang benar:
1. *The quality of public healthcare services in rural districts remain inconsistent.*
2. *Neither the municipal budget nor the private grants covers the full renovation cost.*
3. *The rise in housing prices, combined with stagnant wages, have delayed homeownership.*$$),

(1, 1, 1, 2, 'listening',
 'Shadowing Academic Lectures: Tracking Subject-Verb Signposts',
 'BBC Ideas & Multi-Accent Academic Talks (UK / AUS)',
 $$## Listening & Shadowing (15 Menit)

### 5 Menit — Active Listening (Tanpa Subtitle)
Dengarkan 2–3 menit klip kuliah singkat atau audio akademik berbahasa Inggris beraksen UK/Australia. Fokus menangkap **subjek panjang** dan bagaimana pembicara memberi jeda napas tipis tepat sebelum kata kerja utama (*verb*).

### 10 Menit — Shadowing Script (Baca Bersuara & Tiru Intonasi)
> "The transition toward renewable energy grids / **requires** far more than installing solar panels. / The storage capacity of regional batteries, / alongside the modernization of aging transmission lines, / **determines** whether cities can sustain uninterrupted power."

### Panduan Intonasi (Bahasa Indonesia)
Berikan jeda 0,3 detik pada tanda `/` dan tekankan kata kerja yang dicetak tebal. Cara ini melatih telinga serta mulutmu tetap menjaga akurasi *subject-verb agreement* saat berbicara spontan di IELTS Speaking.$$),

(1, 1, 1, 3, 'vocabulary',
 '5 C1 Academic Collocations: Urbanisation & Infrastructure',
 'English Vocabulary in Use: Advanced — Unit 1',
 $$## Academic Collocations (15 Menit)

### 5 Target Collocations (C1 Academic)
1. **alleviate congestion** — mengurangi kemacetan secara signifikan (*Expanding rail transit can alleviate chronic traffic congestion.*)
2. **viable alternative** — alternatif yang realistis dan layak dijalankan (*Cycling infrastructure offers a viable alternative to private car ownership.*)
3. **exacerbate inequality** — memperparah ketimpangan (*Unregulated housing markets tend to exacerbate socio-economic inequality.*)
4. **pose a significant challenge** — menimbulkan tantangan besar (*Rapid population growth poses a significant challenge to municipal planners.*)
5. **allocate substantial funding** — mengalokasikan dana besar (*Governments must allocate substantial funding to preventive maintenance.*)

### Catatan Bahasa Indonesia
Di IELTS Band 8.0, penguji mencari *natural collocation* (pasangan kata yang wajar dipakai penutur akademik), bukan kata langka yang dipaksakan.

### Latihan 10 Menit
Rangkai 1 paragraf pendek (70–90 kata) tentang transportasi kota menggunakan minimal 4 dari 5 *collocations* di atas tanpa kesalahan *subject-verb agreement*.$$),

(1, 1, 1, 4, 'speaking',
 'Speaking Part 2: Describe a Positive Change in Your City',
 'IELTS Speaking Part 2 — Foundation Fluency Drill',
 $$## Spontaneous Speaking (15 Menit)

### Cue Card (English)
Describe a positive change that has taken place in your city or neighborhood. You should say:
- what the change is
- when and why it happened
- how local residents responded to it
- and explain why you consider it a positive development.

### Alur 15 Menit (Bahasa Indonesia)
- **3 Menit:** Buat 6 kata kunci saja (jangan menulis kalimat penuh). Masukkan 2 *collocations* dari hari Rabu (*viable alternative*, *alleviate congestion*).
- **2 Menit:** Rekam jawabanmu secara spontan tanpa berhenti meski sempat ragu.
- **10 Menit:** Putar ulang rekamanmu. Cek dua hal utama: apakah ada *subject-verb agreement* yang meleset, dan apakah jawaban mengalir logis hingga menit kedua?$$),

(1, 1, 1, 5, 'reading',
 'Reading & Paraphrasing: The Economics of Public Transit',
 'Academic Reading Foundation — Passage 1',
 $$## Reading & Paraphrasing (15 Menit)

### Academic Excerpt (English)
> Municipal authorities across densely populated regions increasingly recognize that widening highways rarely resolves traffic bottlenecks. Instead, empirical studies indicate that additional road capacity induces greater vehicle demand, a phenomenon economists term *induced demand*. Consequently, cities that prioritize high-frequency rail networks and pedestrian corridors often achieve both lower carbon emissions and stronger retail activity near transit hubs. Nevertheless, the upfront capital required for underground rail construction remains a formidable barrier, compelling policymakers to balance long-term economic returns against immediate fiscal constraints.

### Tugas 5 Menit — Parafrase 3 Kalimat Inti (Bahasa Indonesia)
Tulis ulang 3 gagasan berikut dengan struktur kalimat dan kosakata sendiri (tanpa mengubah makna asli):
1. *Widening highways rarely resolves traffic bottlenecks.*
2. *Additional road capacity induces greater vehicle demand.*
3. *The upfront capital required for underground rail construction remains a formidable barrier.*$$),

(1, 1, 1, 6, 'writing',
 'Micro-Writing Task 2: One Error-Free Body Paragraph',
 'IELTS Academic Writing Task 2 — Band 8.0 Accuracy Drill',
 $$## Micro-Writing Academic (15 Menit)

### Writing Prompt (English)
*Some people argue that governments should invest primarily in public transport rather than building new roads. Write **one well-developed body paragraph** (90–120 words) supporting this view.*

### Struktur Paragraf (Bahasa Indonesia)
1. **Topic Sentence:** Nyatakan satu argumen utama secara lugas.
2. **Explanation:** Jelaskan mekanisme sebab-akibatnya.
3. **Specific Example:** Beri contoh konkret tingkat kota/kebijakan.
4. **Mini-Conclusion:** Ikat kembali ke pertanyaan soal.

### Self-Audit Sebelum Selesai
- Periksa setiap subjek + kata kerja utama (minimal 100% akurat).
- Hindari kata sambung klise berlebihan (*Moreover*, *Furthermore* di tiap kalimat).$$),

(1, 1, 1, 7, 'review',
 'Week 1 Review & Error Log Consolidation',
 'BandEight Spaced Repetition Protocol — Week 1',
 $$## Review & Error Log (15 Menit)

### Aturan Hari Minggu (Bahasa Indonesia)
Tidak ada materi baru hari ini. Fokus utama adalah mengunci fondasi Minggu 1 agar tidak bocor di minggu-minggu berikutnya.

### Langkah Review
1. Buka daftar kesalahan dari kuis dan latihan Minggu 1 di **Error Log**.
2. Tulis ulang setiap kalimat yang pernah salah tanpa melihat kunci jawaban terlebih dahulu.
3. Bandingkan 5 *collocations* hari Rabu dengan kalimat yang kamu tulis pada hari Sabtu.
4. Baca ringkasan progres mingguanmu dan tetapkan 1 fokus perbaikan untuk Minggu 2 (Articles).$$),

-- ============================================================================
-- BULAN 1 · MINGGU 2 (Articles: a, an, the, and Zero Article)
-- ============================================================================

(1, 1, 2, 1, 'grammar',
 'Definite, Indefinite & Zero Articles with Abstract Nouns',
 'Cambridge Grammar for IELTS — Unit 7 (Countable & Uncountable Nouns)',
 $$## Grammar Surgery (15 Menit)

### Core Principle (English)
Indonesian does not have grammatical articles, making *a/an/the* one of the top accuracy leaks in IELTS Band 6.0–7.0 scripts.
- Use **zero article** for general uncountable and abstract concepts: *Education plays a central role in economic mobility.* (Not: *The education...*)
- Use **the** when the abstract noun is specified by a post-modifier: ***The** education provided in rural areas requires targeted reform.*
- Always place **a/an** before singular countable nouns introduced for the first time: *This represents **a** significant shift in policy.*

### Catatan Bahasa Indonesia
Tanyakan 2 hal setiap kali menulis kata benda: (1) Bisa dihitung tunggal? Wajib pakai *a/an/the/possessive*. (2) Konsep umum tak terhitung (*information, research, pollution, technology*)? Jangan tambahkan *the* kecuali langsung diikuti penjelasan spesifik (*the research conducted in 2024*).

### Latihan 10 Menit
Koreksi penggunaan artikel pada kalimat berikut:
1. *The technology has transformed way people access the information.*
2. *University degree is no longer guarantee of stable employment.*
3. *Research published last year highlights gap between urban and rural schools.*$$),

(1, 1, 2, 2, 'listening',
 'Shadowing Weak Forms & Unstressed Articles in Academic Speech',
 'Multi-Accent Academic Listening (UK / US)',
 $$## Listening & Shadowing (15 Menit)

### 5 Menit — Focused Listening
Dengarkan klip diskusi pendidikan berdurasi 3 menit. Perhatikan bagaimana penutur asli mengucapkan *a* (/ə/) dan *the* (/ðə/ atau /ðiː/) dengan cepat dan ringan tanpa penekanan.

### 10 Menit — Shadowing Script
> "In **a** knowledge-driven economy, **the** ability to evaluate evidence critically / matters far more than memorizing **a** fixed set of facts. / Yet **the** curriculum in many secondary schools / still prioritizes standardized recall over independent inquiry."

### Catatan Bahasa Indonesia
Jangan melafalkan *a* sebagai "ei" keras atau *the* dengan jeda kaku. Sambungkan artikel secara mulus ke kata benda di depannya agar ritme bicara terdengar natural di level C1.$$),

(1, 1, 2, 3, 'vocabulary',
 '5 C1 Academic Collocations: Education & Research',
 'English Vocabulary in Use: Advanced — Unit 12',
 $$## Academic Collocations (15 Menit)

### 5 Target Collocations (C1 Academic)
1. **empirical evidence** — bukti berbasis observasi/eksperimen (*Policy reforms should rest on robust empirical evidence.*)
2. **foster critical thinking** — menumbuhkan pemikiran kritis (*Seminar discussions foster critical thinking more effectively than rote memorization.*)
3. **bridge the attainment gap** — menjembatani kesenjangan capaian (*Early literacy programs help bridge the attainment gap.*)
4. **academic rigour** — ketatnya standar ilmiah (*Maintaining academic rigour requires transparent assessment criteria.*)
5. **lifelong learning** — pembelajaran sepanjang hayat (*Rapid automation makes lifelong learning an economic necessity.*)

### Latihan 10 Menit
Tulis 5 kalimat terpisah menggunakan masing-masing *collocation* di atas, lalu cek ulang setiap penggunaan *a/an/the* dan *zero article* di kalimatmu.$$),

(1, 1, 2, 4, 'speaking',
 'Speaking Part 2: A Subject or Skill That Changed Your Perspective',
 'IELTS Speaking Part 2 — Article Accuracy Drill',
 $$## Spontaneous Speaking (15 Menit)

### Cue Card (English)
Describe a subject or practical skill you learned that changed the way you think. You should say:
- what the subject or skill was
- how you learned it
- what difficulties you encountered at first
- and explain how it changed your perspective.

### Panduan 15 Menit (Bahasa Indonesia)
- **3 Menit:** Susun poin-poin singkat beserta contoh nyata.
- **2 Menit:** Rekam jawaban penuh tanpa membaca skrip.
- **10 Menit:** Transkripsikan 3 kalimat terpenting dari rekamanmu dan cek apakah kata benda tunggal (*a mentor, a structured approach, the main benefit*) sudah memakai artikel yang tepat.$$),

(1, 1, 2, 5, 'reading',
 'Reading & Paraphrasing: Reimagining Higher Education',
 'Academic Reading Foundation — Passage 2',
 $$## Reading & Paraphrasing (15 Menit)

### Academic Excerpt (English)
> For decades, a four-year residential degree served as the default credential for entry into professional careers. Today, however, escalating tuition fees and rapid shifts in industry requirements have prompted employers to scrutinize whether traditional degrees accurately reflect job readiness. Micro-credentials and modular online courses now offer learners flexible pathways to acquire specialized competencies. While universities retain an unmatched role in foundational research and intellectual socialization, institutions that fail to integrate applied problem-solving risk losing relevance among working adults.

### Tugas 5 Menit — Parafrase 3 Kalimat Inti
Parafrasekan 3 kalimat berikut dengan memperhatikan artikel (*a/the/zero article*):
1. *Escalating tuition fees have prompted employers to scrutinize traditional degrees.*
2. *Micro-credentials offer learners flexible pathways to acquire specialized competencies.*
3. *Universities retain an unmatched role in foundational research.*$$),

(1, 1, 2, 6, 'writing',
 'Micro-Writing Task 1: Overview Paragraph Without Article Errors',
 'IELTS Academic Writing Task 1 — Data Overview Precision',
 $$## Micro-Writing Academic (15 Menit)

### Writing Prompt (English)
Imagine a line graph showing university enrollment rates in three countries (Country A, B, and C) from 2000 to 2020. Country A rose steadily from 35% to 62%, Country B remained stable near 48%, and Country C doubled from 20% to 40%.
*Write a **2-sentence Overview** plus **1 detailed comparison paragraph** (90–110 words).*

### Catatan Bahasa Indonesia
Perhatikan artikel wajib di Task 1: *the proportion of students*, *a steady upward trend*, *the highest figure*, *an overall increase*. Hindari menulis *percentage of students increased* tanpa *the*.$$),

(1, 1, 2, 7, 'review',
 'Week 2 Review & Cumulative Error Audit (SVA + Articles)',
 'BandEight Spaced Repetition Protocol — Week 2',
 $$## Review & Error Log (15 Menit)

### Fokus Review (Bahasa Indonesia)
1. Tinjau semua catatan error kategori `articles` dan `subject_verb_agreement` dari 2 minggu terakhir.
2. Ambil 1 paragraf yang kamu tulis di hari Sabtu, lalu lingkari semua kata benda (*nouns*) untuk memastikan tidak ada kata benda tunggal tanpa artikel.
3. Catat 2 pola kesalahan yang paling sering berulang agar AI Tutor memantaunya di Minggu 3.$$),

-- ============================================================================
-- BULAN 1 · MINGGU 3 (Tenses Precision: Present Perfect vs Past Simple & Past Perfect)
-- ============================================================================

(1, 1, 3, 1, 'grammar',
 'Present Perfect vs Past Simple & Past Perfect in Academic Reporting',
 'Cambridge Grammar for IELTS — Units 3 & 4 (Past & Perfect Tenses)',
 $$## Grammar Surgery (15 Menit)

### Core Principle (English)
Time boundaries dictate tense selection in IELTS Writing and Speaking:
- **Past Simple** for finished time periods (*in 2015, over the last decade until 2020, during the nineteenth century*): *Smartphone adoption **surged** sharply between 2010 and 2018.*
- **Present Perfect** for unfinished periods or past actions with present relevance (*since 2015, in recent years, over the past decade*): *Artificial intelligence **has reshaped** diagnostic workflows since 2020.*
- **Past Perfect** strictly to sequence an earlier past event before another past anchor: *By 2019, renewable output **had surpassed** coal generation for the first time.*

### Catatan Bahasa Indonesia
Jangan pernah menggabungkan *Present Perfect* dengan keterangan waktu lampau yang sudah selesai (*has increased in 2010* → SALAH). Gunakan *Past Simple* jika tahunnya sudah berlalu.

### Latihan 10 Menit
Perbaiki kesalahan tense pada 3 kalimat akademik ini:
1. *In 2018, global internet penetration has exceeded fifty percent.*
2. *Since the policy took effect, commuter fatalities declined steadily.*
3. *By the time the new airport opened in 2022, passenger traffic already doubled.*$$),

(1, 1, 3, 2, 'listening',
 'Shadowing Timeline Markers in Documentary Narration',
 'Multi-Accent Academic Listening (AUS / UK)',
 $$## Listening & Shadowing (15 Menit)

### 5 Menit — Active Listening
Dengarkan cuplikan dokumenter sejarah sains atau teknologi (3 menit). Catat setiap frasa penanda waktu (*by the mid-1990s*, *ever since*, *prior to*) dan perhatikan bentuk kata kerja yang mengikutinya.

### 10 Menit — Shadowing Script
> "For nearly a century, commercial aviation **relied** on incremental improvements in jet fuel efficiency. / Over the past decade, however, rising carbon targets **have accelerated** investment in electric propulsion. / By the time regulators introduced stricter emissions caps, / several regional airlines **had already committed** to hybrid fleets."

### Catatan Bahasa Indonesia
Latih kontraksi alami dan penekanan pada kata bantu (*have accelerated*, *had already committed*) agar transisi antar-tense terdengar mulus dan jelas.$$),

(1, 1, 3, 3, 'vocabulary',
 '5 C1 Academic Collocations: Technology & Innovation',
 'Collins COBUILD Key Words for IELTS Book 1 — Technology',
 $$## Academic Collocations (15 Menit)

### 5 Target Collocations (C1 Academic)
1. **technological obsolescence** — keusangan teknologi (*Rapid hardware cycles accelerate technological obsolescence.*)
2. **streamline operations** — merampingkan proses operasional (*Cloud automation has streamlined hospital administrative operations.*)
3. **raise ethical concerns** — memunculkan kekhawatiran etis (*Algorithmic hiring systems have raised serious ethical concerns.*)
4. **widespread adoption** — adopsi secara luas (*Affordable sensors paved the way for widespread adoption in agriculture.*)
5. **unintended consequences** — konsekuensi yang tidak diinginkan (*Early social platforms produced unintended consequences for public discourse.*)

### Latihan 10 Menit
Buat 3 kalimat yang masing-masing memakai Past Simple, Present Perfect, dan Past Perfect sambil memasukkan minimal 4 dari 5 *collocations* di atas.$$),

(1, 1, 3, 4, 'speaking',
 'Speaking Part 2: A Technology That Changed How People Work',
 'IELTS Speaking Part 2 — Tense Control Drill',
 $$## Spontaneous Speaking (15 Menit)

### Cue Card (English)
Describe a piece of technology that has significantly changed how people work in your field or country. You should say:
- what the technology is
- how people used to work before it existed
- how it has changed daily routines
- and explain whether its impact has been mostly positive or negative.

### Panduan 15 Menit (Bahasa Indonesia)
Cue card ini sengaja memancing perpindahan 3 tense: masa lalu (*used to / Past Simple*), dampak sampai sekarang (*Present Perfect*), dan evaluasi masa kini (*Present Simple*). Rekam 2 menit lalu cek apakah perpindahan tense-mu konsisten.$$),

(1, 1, 3, 5, 'reading',
 'Reading & Paraphrasing: Automation Across Industrial Eras',
 'Academic Reading Foundation — Passage 3',
 $$## Reading & Paraphrasing (15 Menit)

### Academic Excerpt (English)
> Historical anxieties surrounding workplace automation are hardly unprecedented. When mechanized looms spread across nineteenth-century textile mills, artisans feared permanent displacement; yet over subsequent decades, industrial expansion generated entirely new clerical and engineering occupations. What distinguishes contemporary digital automation is its velocity and cognitive reach. Software systems that had previously automated routine calculations now draft legal summaries and inspect medical imagery, compressing the timeframe within which workers must retrain.

### Tugas 5 Menit — Parafrase 3 Kalimat Inti
1. *Historical anxieties surrounding workplace automation are hardly unprecedented.*
2. *What distinguishes contemporary digital automation is its velocity and cognitive reach.*
3. *This compresses the timeframe within which workers must retrain.*$$),

(1, 1, 3, 6, 'writing',
 'Micro-Writing Task 1: Reporting Historical & Present Data Together',
 'IELTS Academic Writing Task 1 — Mixed-Time Accuracy',
 $$## Micro-Writing Academic (15 Menit)

### Writing Prompt (English)
A table compares household energy sources in 1995 and today: natural gas fell from 58% to 34%, solar rose from 2% to 29%, while grid electricity shifted slightly from 40% to 37%.
*Write one concise analytical paragraph (90–115 words) combining Past Simple for 1995 figures and Present Perfect / Present Simple for ongoing shifts.*

### Self-Audit (Bahasa Indonesia)
Pastikan setiap angka tahun 1995 memakai *Past Simple* dan perubahan hingga hari ini memakai *Present Perfect* atau *Present Simple* secara konsisten.$$),

(1, 1, 3, 7, 'review',
 'Week 3 Review & Error Log Consolidation (Tenses)',
 'BandEight Spaced Repetition Protocol — Week 3',
 $$## Review & Error Log (15 Menit)

### Langkah Review (Bahasa Indonesia)
1. Kerjakan ulang seluruh item *Error Log* yang jatuh tempo hari ini (Minggu 1 tahap +7 hari & Minggu 2 tahap +3 hari).
2. Periksa catatan kesalahan tense pada latihan menulis hari Sabtu.
3. Siapkan dirimu untuk Minggu 4: menggabungkan kalimat menjadi *Complex Sentences* dan *Academic Passive Voice*.$$),

-- ============================================================================
-- BULAN 1 · MINGGU 4 (Complex Sentences, Contrast Clauses & Academic Passive)
-- ============================================================================

(1, 1, 4, 1, 'grammar',
 'Relative Clauses, Contrast Subordinators & Academic Passive Voice',
 'Cambridge Grammar for IELTS — Units 18, 20 & 22',
 $$## Grammar Surgery (15 Menit)

### Core Principle (English)
Band 8.0 Grammatical Range requires natural subordination without run-on sentences:
- **Contrast Subordinators:** Use *although / whereas* + full clause, and *despite / in spite of* + noun phrase or *-ing* verb.
  - **Incorrect:** *Although the high cost, the policy succeeded.*
  - **Band 8.0:** *Despite the high initial cost, the policy succeeded.* / *Although the initial cost was high, the policy succeeded.*
- **Non-defining Relative Clauses:** Always use *which* (never *that*) after a comma: *Carbon taxes discourage waste, **which** accelerates clean innovation.*
- **Academic Passive Voice:** Use passive when the process or outcome matters more than the actor: *Water samples **were collected** across twelve coastal stations.*

### Catatan Bahasa Indonesia
Jangan pernah memasang *although* dan *but* di dalam satu kalimat (*Although it is expensive, but it works* → SALAH besar di IELTS). Pilih salah satu saja.

### Latihan 10 Menit
Gabungkan 3 pasang ide berikut menjadi kalimat kompleks bergaya akademik:
1. *Renewable subsidies are costly. They reduce long-term healthcare spending.* (gunakan *although* atau *despite*)
2. *Researchers monitored twelve rivers. This revealed microplastic accumulation.* (gunakan *, which*)
3. *Authorities enforce strict zoning laws in historic districts.* (ubah ke *Academic Passive Voice*)$$),

(1, 1, 4, 2, 'listening',
 'Shadowing Contrast Stress & Clause Pausing in Debates',
 'Multi-Accent Academic Debates (UK / US / AUS)',
 $$## Listening & Shadowing (15 Menit)

### 5 Menit — Focused Listening
Dengarkan debat kebijakan publik berdurasi 3 menit. Dengarkan intonasi naik sedikit pada akhir klausa *although/while* yang menandakan pembicara akan segera menyampaikan argumen tandingan.

### 10 Menit — Shadowing Script
> "**While** carbon pricing can raise short-term energy bills for households, / **revenues** generated from the levy can be rebated directly to lower-income families, / **which** protects vulnerable groups without weakening the climate incentive."

### Catatan Bahasa Indonesia
Perhatikan alur napas 3 bagian di atas: konsesi (*While...*), argumen utama (*revenues...*), dan dampak (*which...*). Ini pola kalimat emas untuk Speaking Part 3 dan Writing Task 2.$$),

(1, 1, 4, 3, 'vocabulary',
 '5 C1 Academic Collocations: Environment & Public Policy',
 'English Vocabulary in Use: Advanced — Unit 24',
 $$## Academic Collocations (15 Menit)

### 5 Target Collocations (C1 Academic)
1. **mitigate climate risks** — memitigasi risiko iklim (*Coastal wetlands play a vital role in mitigating climate risks.*)
2. **stringent regulations** — regulasi ketat (*Stringent regulations were introduced to curb industrial runoff.*)
3. **irreversible damage** — kerusakan yang tidak dapat dipulihkan (*Unchecked deforestation inflicts irreversible damage on biodiversity.*)
4. **financial incentives** — insentif finansial (*Targeted financial incentives encourage households to adopt heat pumps.*)
5. **collective responsibility** — tanggung jawab bersama (*Waste reduction requires collective responsibility across producers and consumers.*)

### Latihan 10 Menit
Tulis 1 paragraf pendek yang memadukan 1 *contrast clause*, 1 *passive voice*, dan minimal 4 *collocations* di atas.$$),

(1, 1, 4, 4, 'speaking',
 'Speaking Part 2: An Environmental Initiative Worth Expanding',
 'IELTS Speaking Part 2 — Complex Clause Fluency',
 $$## Spontaneous Speaking (15 Menit)

### Cue Card (English)
Describe an environmental initiative or policy you believe should be expanded globally. You should say:
- what the initiative involves
- where it has been implemented
- what challenges it faces
- and explain why expanding it would bring lasting benefits.

### Panduan 15 Menit (Bahasa Indonesia)
Target khusus hari ini: gunakan minimal 2 kalimat kontras (*While..., ...* / *Despite..., ...*) secara natural saat merekam 2 menit tanpa terdengar menghafal.$$),

(1, 1, 4, 5, 'reading',
 'Reading & Paraphrasing: Carbon Pricing and Behavioral Change',
 'Academic Reading Foundation — Passage 4',
 $$## Reading & Paraphrasing (15 Menit)

### Academic Excerpt (English)
> Policymakers debating environmental reform frequently divide over whether voluntary awareness campaigns or binding economic instruments yield stronger results. Although public education fosters long-term norms, empirical evaluations show that behavioral shifts accelerate markedly when price signals align with ecological goals. In jurisdictions where landfill fees and congestion charges were introduced alongside transparent public rebates, waste volumes declined within two years without eroding public support.

### Tugas 5 Menit — Parafrase 3 Kalimat Inti
1. *Behavioral shifts accelerate markedly when price signals align with ecological goals.*
2. *Landfill fees were introduced alongside transparent public rebates.*
3. *Waste volumes declined within two years without eroding public support.*$$),

(1, 1, 4, 6, 'writing',
 'Micro-Writing Task 2: Balanced Concession Paragraph',
 'IELTS Academic Writing Task 2 — Cohesion & Complex Structures',
 $$## Micro-Writing Academic (15 Menit)

### Writing Prompt (English)
*Some argue that individual lifestyle changes are too small to address climate change and that only strict government legislation matters. Write **one balanced concession paragraph** (100–130 words) acknowledging the opposing point before defending your stance.*

### Catatan Bahasa Indonesia
Awali dengan konsesi singkat (*While individual habits alone cannot decarbonize heavy industry, ...*) lalu kembangkan argumen utamamu dengan presisi grammar Minggu 1–4.$$),

(1, 1, 4, 7, 'review',
 'Month 1 Synthesis & Error Log Mastery Check',
 'BandEight Spaced Repetition Protocol — End of Month 1',
 $$## Review & Sintesis Bulan 1 (15 Menit)

### Evaluasi Fondasi Bulan 1 (Bahasa Indonesia)
Selamat menyelesaikan 28 hari penuh Bulan 1! Gunakan 15 menit hari ini untuk:
1. Mengulang semua item *Error Log* dari Minggu 1–4 (`subject_verb_agreement`, `articles`, `tenses`, `complex_clauses`).
2. Membaca ulang 4 paragraf *Micro-Writing* Sabtu yang sudah kamu buat—perhatikan seberapa jauh akurasi kalimatmu meningkat dibanding Hari 1.
3. Bersiap masuk ke Bulan 2: memperdalam *Compound-Complex Punctuation, Gerunds/Infinitives*, dan kolokasi akademik lanjutan.$$),

-- ============================================================================
-- BULAN 2–24 · KERANGKA MODUL LENGKAP 2 TAHUN (MINGGU 5–104)
-- 13 Minggu per Kuartal × 8 Kuartal = 104 Minggu Total
-- ============================================================================

-- ---- FASE 1: BULAN 2 (Minggu 5–8) ----
(1, 2, 5, 1, 'grammar', 'Gerunds, Infinitives & Verb Patterns in Academic Prose', 'Cambridge Grammar for IELTS — Unit 15', 'Kerangka Minggu 5 (Bulan 2): Pola kata kerja akademik (gerund vs infinitive), shadowing kuliah sains, 5 kolokasi C1 kesehatan publik, Speaking Part 2, Reading & Micro-Writing.'),
(1, 2, 6, 1, 'grammar', 'Punctuation for Clarity: Commas, Semicolons & Avoiding Comma Splices', 'Cambridge Grammar for IELTS — Unit 21', 'Kerangka Minggu 6 (Bulan 2): Eliminasi comma splice dan run-on sentence, latihan jeda intonasi, 5 kolokasi C1 ekonomi global, serta bedah paragraf Task 2.'),
(1, 2, 7, 1, 'vocabulary', 'Academic Word Families & Precision Prepositions (in, on, at, by, for)', 'English Vocabulary in Use: Advanced — Units 5–6', 'Kerangka Minggu 7 (Bulan 2): Preposisi dependen akademik (contribute to, rely on, account for), shadowing podcast multi-aksen, dan parafrase teks akademik.'),
(1, 2, 8, 1, 'writing', 'Cohesive Reference: Pronouns, Demonstratives & Avoiding Repetition', 'Cambridge Grammar for IELTS — Unit 24', 'Kerangka Minggu 8 (Bulan 2): Penggunaan this/these + summary noun untuk kohesi Band 8.0 tanpa pengulangan kata penghubung klise.'),

-- ---- FASE 1: BULAN 3 (Minggu 9–13 · Kuartal 1) ----
(1, 3, 9, 1, 'grammar', 'Participle Clauses for Concise Academic Writing', 'Cambridge Grammar for IELTS — Unit 19', 'Kerangka Minggu 9 (Bulan 3): Memadatkan klausa relatif dengan present/past participle clauses tanpa menimbulkan dangling modifiers.'),
(1, 3, 10, 1, 'grammar', 'Quantifiers, Determiners & Data Precision (fewer vs less, majority of)', 'Cambridge Grammar for IELTS — Unit 8', 'Kerangka Minggu 10 (Bulan 3): Akurasi quantifier untuk deskripsi data Task 1 dan argumen terukur Task 2.'),
(1, 3, 11, 1, 'listening', 'Multi-Accent Immersion: Distinguishing UK, Australian & Canadian Cues', 'Collins COBUILD Key Words for IELTS Book 1', 'Kerangka Minggu 11 (Bulan 3): Pelatihan telinga lintas aksen akademik, pengenalan distractor angka/tanggal, dan shadowing ritme cepat.'),
(1, 3, 12, 1, 'reading', 'Paraphrasing Dense Academic Abstracts & Identifying Main Claims', 'English Vocabulary in Use: Advanced — Units 18–19', 'Kerangka Minggu 12 (Bulan 3): Teknik memetakan argumen utama penulis dan memparafrasekan abstrak riset tanpa kehilangan nuansa.'),
(1, 3, 13, 1, 'review', 'Quarter 1 Boss Fight Preparation: Grammar Foundation Audit (Bulan 1–3)', 'Quarterly Boss Fight #1 — 45-Minute Diagnostic', 'Kerangka Minggu 13 (Akhir Kuartal 1): Evaluasi komprehensif 45 menit (20 soal Grammar & Vocab C1 + 1 Reading Passage + 1 Esai 250 kata) untuk mengunci fondasi Bulan 1–3.'),

-- ---- FASE 1: BULAN 4 (Minggu 14–17) ----
(1, 4, 14, 1, 'grammar', 'Conditionals Type 2 & 3 for Hypothetical Policy Arguments', 'Cambridge Grammar for IELTS — Unit 17', 'Kerangka Minggu 14 (Bulan 4): Menggunakan conditional tipe 2 dan 3 secara presisi untuk menganalisis skenario kebijakan di Writing Task 2 dan Speaking Part 3.'),
(1, 4, 15, 1, 'grammar', 'Inverted Conditionals (Had..., Should..., Were...) for Band 8.0 Range', 'Cambridge Grammar for IELTS — Unit 17 & 25', 'Kerangka Minggu 15 (Bulan 4): Inversi formal yang natural dan hemat dipakai (1x per esai) untuk meningkatkan skor Grammatical Range.'),
(1, 4, 16, 1, 'vocabulary', 'C1 Collocations on Science, Evidence & Causality', 'English Vocabulary in Use: Advanced — Units 30–31', 'Kerangka Minggu 16 (Bulan 4): Kosakata sebab-akibat tingkat lanjut (precipitate, stem from, correlate with, yield insights).'),
(1, 4, 17, 1, 'speaking', 'Extending Answers Naturally: From Part 1 Personal to Part 3 Abstract', 'Collins COBUILD Key Words for IELTS Book 1', 'Kerangka Minggu 17 (Bulan 4): Membangun jawaban Speaking terstruktur dengan transisi alami tanpa jeda kosong berkepanjangan.'),

-- ---- FASE 1: BULAN 5 (Minggu 18–21) ----
(1, 5, 18, 1, 'grammar', 'Modals of Speculation, Hedging & Academic Caution', 'Cambridge Grammar for IELTS — Units 13–14', 'Kerangka Minggu 18 (Bulan 5): Teknik academic hedging (may well, is likely to, could potentially, appears to) agar argumen tidak terdengar ekstrem atau over-generalized.'),
(1, 5, 19, 1, 'grammar', 'Nominalisation: Turning Clauses Into Academic Noun Phrases', 'Cambridge Grammar for IELTS — Unit 25', 'Kerangka Minggu 19 (Bulan 5): Mengubah gaya bicara kasual menjadi gaya akademik ringkas melalui nominalisasi (e.g., "cities grow rapidly" -> "rapid urban expansion").'),
(1, 5, 20, 1, 'reading', 'Reading Economics & Science Longform Articles (The Economist / Nature Style)', 'Academic Reading Immersion — Phase 1', 'Kerangka Minggu 20 (Bulan 5): Membangun stamina membaca teks 600–800 kata dengan pemetaan struktur paragraf dan inferensi nada penulis.'),
(1, 5, 21, 1, 'writing', 'Comparing & Contrasting Evidence with Hedged Precision', 'English Vocabulary in Use: Advanced — Units 35–36', 'Kerangka Minggu 21 (Bulan 5): Menyusun paragraf perbandingan kebijakan menggunakan modal hedging dan nominalisasi.'),

-- ---- FASE 1: BULAN 6 (Minggu 22–26 · Kuartal 2) ----
(1, 6, 22, 1, 'grammar', 'Cleft Sentences & Fronting for Rhetorical Emphasis', 'Cambridge Grammar for IELTS — Unit 25', 'Kerangka Minggu 22 (Bulan 6): Memvariasikan struktur awal kalimat dengan cleft sentences (It is... that..., What matters most is...) secara terukur.'),
(1, 6, 23, 1, 'listening', 'Note-Taking Under Speed: Academic Podcasts & TED-Style Talks', 'Multi-Accent Academic Immersion', 'Kerangka Minggu 23 (Bulan 6): Latihan mencatat kata kunci sambil menyimak kuliah 5 menit tanpa kehilangan alur argumen.'),
(1, 6, 24, 1, 'vocabulary', 'C1 Collocations on Media, Culture & Globalisation', 'English Vocabulary in Use: Advanced — Units 40–42', 'Kerangka Minggu 24 (Bulan 6): Kolokasi seputar globalisasi, identitas budaya, dan disrupsi media digital.'),
(1, 6, 25, 1, 'speaking', 'Pronunciation Polish: Word Stress, Linking & Thought Groups', 'Shadowing Mastery — Phase 1 Finale', 'Kerangka Minggu 25 (Bulan 6): Memperhalus kejelasan artikulasi, penekanan suku kata akademik, dan pengelompokan frasa.'),
(1, 6, 26, 1, 'review', 'Quarter 2 Boss Fight: End of Phase 1 C1 Foundation Exam', 'Quarterly Boss Fight #2 — 45-Minute Diagnostic', 'Kerangka Minggu 26 (Akhir Fase 1 / Bulan 6): Ujian kenaikan fase 45 menit untuk memastikan fondasi grammar C1 dan input akademik siap masuk ke bedah format IELTS.'),

-- ---- FASE 2: BULAN 7 (Minggu 27–30) ----
(2, 7, 27, 1, 'reading', 'IELTS Reading Architecture: Skimming, Scanning & Keyword Mapping', 'The Official Cambridge Guide to IELTS — Reading Ch. 1–2', 'Kerangka Minggu 27 (Bulan 7): Membedah 3 passage IELTS Academic, manajemen waktu 20 menit per passage, dan pemetaan sinonim pertanyaan.'),
(2, 7, 28, 1, 'reading', 'True / False / Not Given & Yes / No / Not Given Precision', 'The Official Cambridge Guide to IELTS — Reading Ch. 3', 'Kerangka Minggu 28 (Bulan 7): Membedakan False (bertentangan langsung) vs Not Given (tidak ada bukti di teks) secara sistematis.'),
(2, 7, 29, 1, 'listening', 'IELTS Listening Sections 1 & 2: Distractors & Self-Corrections', 'The Official Cambridge Guide to IELTS — Listening Ch. 1–2', 'Kerangka Minggu 29 (Bulan 7): Mengenali jebakan pembicara yang meralat informasi (actually, wait, sorry I meant...) agar akurasi Section 1–2 menyentuh 20/20.'),
(2, 7, 30, 1, 'vocabulary', 'Paraphrase Recognition: High-Frequency IELTS Reading Synonyms', 'The Key to IELTS Success — Pauline Cullen', 'Kerangka Minggu 30 (Bulan 7): Menerapkan konsep open-loop practice untuk mengenali parafrase makna, bukan sekadar padanan kamus.'),

-- ---- FASE 2: BULAN 8 (Minggu 31–34) ----
(2, 8, 31, 1, 'reading', 'Matching Headings & Paragraph Information Without Trap Answers', 'The Official Cambridge Guide to IELTS — Reading Ch. 4', 'Kerangka Minggu 31 (Bulan 8): Membaca gagasan pokok paragraf sebelum melihat daftar heading agar tidak terjebak kata kunci pengecoh.'),
(2, 8, 32, 1, 'reading', 'Summary, Table & Diagram Completion Under Time Pressure', 'IELTS Liz — Reading Strategies', 'Kerangka Minggu 32 (Bulan 8): Memprediksi jenis kata (noun/adj/verb) dan batas jumlah kata (NO MORE THAN TWO WORDS) secara presisi.'),
(2, 8, 33, 1, 'listening', 'IELTS Listening Section 3: Academic Discussions & Attitude Shifts', 'The Official Cambridge Guide to IELTS — Listening Ch. 3', 'Kerangka Minggu 33 (Bulan 8): Melacak siapa menyetujui atau menolak ide apa dalam percakapan 2–3 mahasiswa dan dosen.'),
(2, 8, 34, 1, 'listening', 'Maps, Plans & Multiple-Choice Traps in Listening', 'The Official Cambridge Guide to IELTS — Listening Ch. 4', 'Kerangka Minggu 34 (Bulan 8): Strategi orientasi peta dan eliminasi opsi Multiple Choice yang hanya mengulang kata dari audio.'),

-- ---- FASE 2: BULAN 9 (Minggu 35–39 · Kuartal 3) ----
(2, 9, 35, 1, 'listening', 'IELTS Listening Section 4: Academic Monologues & Signposting', 'The Official Cambridge Guide to IELTS — Listening Ch. 5', 'Kerangka Minggu 35 (Bulan 9): Mengikuti kuliah panjang tanpa jeda dengan membaca 2 baris ke depan dan memanfaatkan penanda transisi pembicara.'),
(2, 9, 36, 1, 'reading', 'Multiple Choice, Matching Features & Writer Claims (Passage 3)', 'The Official Cambridge Guide to IELTS — Reading Ch. 5–6', 'Kerangka Minggu 36 (Bulan 9): Menaklukkan teks tersulit (Passage 3) dengan analisis sikap, nada, dan klaim peneliti.'),
(2, 9, 37, 1, 'vocabulary', 'Signposting & Academic Reporting Verbs for Reading/Listening', 'The Key to IELTS Success — Pauline Cullen', 'Kerangka Minggu 37 (Bulan 9): Membedakan nuansa kata kerja laporan (assert, contend, concede, refute, speculate).'),
(2, 9, 38, 1, 'reading', 'Timed Mini-Mock: 2 Passages + 2 Listening Sections Analysis', 'The Official Cambridge Guide to IELTS — Practice Set', 'Kerangka Minggu 38 (Bulan 9): Latihan terukur dan bedah akar penyebab setiap jawaban salah.'),
(2, 9, 39, 1, 'review', 'Quarter 3 Boss Fight: Reading & Listening Strategy Diagnostic', 'Quarterly Boss Fight #3 — 45-Minute Diagnostic', 'Kerangka Minggu 39 (Akhir Kuartal 3): Evaluasi strategi Reading & Listening untuk memastikan target akurasi terus menanjak menuju 32+/40.'),

-- ---- FASE 2: BULAN 10 (Minggu 40–43) ----
(2, 10, 40, 1, 'writing', 'Writing Task 1 Academic: Line Graphs, Bar Charts & Trend Verbs', 'Collins Writing for IELTS (2nd Ed) — Units 1–3', 'Kerangka Minggu 40 (Bulan 10): Menyusun Overview yang tajam (kunci Band 7.0+ Task Achievement) dan mengelompokkan data secara logis.'),
(2, 10, 41, 1, 'writing', 'Writing Task 1 Academic: Pie Charts, Tables & Static Comparisons', 'Collins Writing for IELTS (2nd Ed) — Units 4–5', 'Kerangka Minggu 41 (Bulan 10): Membandingkan proporsi statis menggunakan frasa perbandingan C1 (twice as high as, accounted for marginally over a third).'),
(2, 10, 42, 1, 'writing', 'Writing Task 1 Academic: Maps (Spatial Changes Over Time)', 'IELTS Liz & IELTS Advantage — Task 1 Maps', 'Kerangka Minggu 42 (Bulan 10): Kosakata arah, passive voice perubahan tata ruang (was demolished to make way for, underwent extensive redevelopment).'),
(2, 10, 43, 1, 'writing', 'Writing Task 1 Academic: Process Diagrams (Natural & Manufacturing)', 'Collins Writing for IELTS (2nd Ed) — Unit 6', 'Kerangka Minggu 43 (Bulan 10): Menjelaskan tahapan proses secara runtut menggunakan passive voice dan sequencing clauses.'),

-- ---- FASE 2: BULAN 11 (Minggu 44–47) ----
(2, 11, 44, 1, 'writing', 'Writing Task 2 Blueprint: Opinion (Agree/Disagree) Essays', 'IELTS Advantage — Task 2 Essay Architecture', 'Kerangka Minggu 44 (Bulan 11): Merancang posisi yang jelas sejak Introduction hingga Conclusion tanpa kontradiksi internal.'),
(2, 11, 45, 1, 'writing', 'Writing Task 2 Blueprint: Discussion (Both Views) & Advantages/Disadvantages', 'Collins Writing for IELTS (2nd Ed) — Units 7–9', 'Kerangka Minggu 45 (Bulan 11): Membahas kedua sisi secara adil sambil tetap menegaskan posisi pribadi sesuai instruksi soal.'),
(2, 11, 46, 1, 'writing', 'Writing Task 2 Blueprint: Problem/Solution & Two-Part Direct Questions', 'Collins Writing for IELTS (2nd Ed) — Units 10–11', 'Kerangka Minggu 46 (Bulan 11): Menjawab seluruh sub-pertanyaan secara seimbang agar Task Response tidak tertahan di Band 6.0.'),
(2, 11, 47, 1, 'writing', 'Idea Generation in 5 Minutes: Turning Prompts Into Specific Arguments', 'The Key to IELTS Success — Writing Planning', 'Kerangka Minggu 47 (Bulan 11): Teknik brainstorming 5 menit agar paragraf selalu konkret, relevan, dan bebas klise umum.'),

-- ---- FASE 2: BULAN 12 (Minggu 48–52 · Kuartal 4 / Akhir Tahun 1) ----
(2, 12, 48, 1, 'speaking', 'Speaking Part 1 Mastery: Natural Extension Without Rehearsed Scripts', 'Collins Speaking for IELTS — Units 1–4', 'Kerangka Minggu 48 (Bulan 12): Pola jawaban 2–3 kalimat yang hangat, spontan, dan kaya variasi kosakata harian.'),
(2, 12, 49, 1, 'speaking', 'Speaking Part 2 Mastery: 1-Minute Planning & 2-Minute Storytelling', 'Collins Speaking for IELTS — Units 5–8', 'Kerangka Minggu 49 (Bulan 12): Mengelola waktu 2 menit penuh dengan detail deskriptif, transisi kronologis, dan refleksi pribadi.'),
(2, 12, 50, 1, 'speaking', 'Speaking Part 3 Mastery: Abstract Analysis, Comparing & Speculating', 'Collins Speaking for IELTS — Units 9–12', 'Kerangka Minggu 50 (Bulan 12): Menjawab pertanyaan abstrak dengan kerangka Posisi -> Alasan -> Contoh Masyarakat -> Nuansa.'),
(2, 12, 51, 1, 'review', 'Year 1 Comprehensive Review: Integrating All 4 IELTS Skills', 'The Official Cambridge Guide to IELTS — Full Review', 'Kerangka Minggu 51 (Bulan 12): Menggabungkan seluruh strategi 4 skill dan membersihkan Error Log Tahun 1.'),
(2, 12, 52, 1, 'review', 'Quarter 4 Boss Fight: End of Year 1 Milestone Evaluation', 'Quarterly Boss Fight #4 — Year 1 Benchmark', 'Kerangka Minggu 52 (Akhir Tahun 1 / Akhir Fase 2): Evaluasi 45 menit + diagnostik kesiapan masuk Fase 3 (Band 7.0 menuju 8.0).'),

-- ---- FASE 3: BULAN 13 (Minggu 53–56) ----
(3, 13, 53, 1, 'grammar', 'Eliminating Band 6.5 Ceilings: High-Frequency Accuracy Leaks', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 1–6', 'Kerangka Minggu 53 (Bulan 13): Membedah kesalahan paling sering yang menahan peserta di Band 6.5 (countable nouns, verb agreement, prepositions).'),
(3, 13, 54, 1, 'vocabulary', 'Precision Over Complexity: Natural C1 Lexical Resource', 'Cambridge Vocabulary for IELTS Advanced (Band 6.5+) — Units 1–4', 'Kerangka Minggu 54 (Bulan 13): Memilih kosakata akademik yang tepat konteks (register & collocation) dibanding kata bombastis yang janggal.'),
(3, 13, 55, 1, 'writing', 'Deconstructing Official British Council Writing Band 8.0 Descriptors', 'Official IELTS Writing Band Descriptors + IELTS Advantage Samples', 'Kerangka Minggu 55 (Bulan 13): Membandingkan esai Band 6.5 vs Band 8.0 berdasarkan 4 kriteria resmi (TR, CC, LR, GRA).'),
(3, 13, 56, 1, 'speaking', 'Speaking Part 3 Under Examiner Scrutiny: Eliminating Fillers & Self-Repairs', 'Official IELTS Speaking Band Descriptors', 'Kerangka Minggu 56 (Bulan 13): Mengganti jeda gugup dengan frasa berpikir natural (That is an intriguing angle, It largely depends on...).'),

-- ---- FASE 3: BULAN 14 (Minggu 57–60) ----
(3, 14, 57, 1, 'grammar', 'Error-Free Complex Clauses: Subordinate, Relative & Inversion Audit', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 7–12', 'Kerangka Minggu 57 (Bulan 14): Melatih penulisan di mana mayoritas kalimat dalam esai benar-benar bebas error (syarat utama GRA Band 8.0).'),
(3, 14, 58, 1, 'writing', 'Invisible Cohesion: Thematic Progression Without Mechanical Linkers', '100 Real Band 7, 8 + 9 Writing Task 2 Essay Samples', 'Kerangka Minggu 58 (Bulan 14): Mengganti penghubung kaku (Firstly, Moreover, In conclusion) dengan kohesi logis berbasis referensi dan alur ide.'),
(3, 14, 59, 1, 'vocabulary', 'C1 Topic Lexis: Public Health, Demographics & Ageing Societies', 'Cambridge Vocabulary for IELTS Advanced — Units 5–8', 'Kerangka Minggu 59 (Bulan 14): Bank kolokasi spesifik topik kesehatan publik, penuaan populasi, dan ketahanan sistem medis.'),
(3, 14, 60, 1, 'writing', 'Task 1 Precision Clinic: Selecting Key Features & Avoiding Data Dumps', 'IELTS Advantage — Band 8.0 Task 1 Clinic', 'Kerangka Minggu 60 (Bulan 14): Menghindari jebakan menyebut semua angka secara mekanis; fokus pada perbandingan bermakna dan tren utama.'),

-- ---- FASE 3: BULAN 15 (Minggu 61–65 · Kuartal 5) ----
(3, 15, 61, 1, 'vocabulary', 'C1 Topic Lexis: Economy, Work Automation & Social Mobility', 'Cambridge Vocabulary for IELTS Advanced — Units 9–12', 'Kerangka Minggu 61 (Bulan 15): Kolokasi tingkat tinggi untuk topik ketenagakerjaan, pajak, inflasi, dan mobilitas sosial.'),
(3, 15, 62, 1, 'writing', 'Argument Depth: Turning Generic Claims Into Nuanced Band 8.0 Analysis', '100 Real Band 7, 8 + 9 Writing Task 2 Essay Samples', 'Kerangka Minggu 62 (Bulan 15): Memperdalam penalaran kausal dan mempersempit klaim dengan contoh yang terukur.'),
(3, 15, 63, 1, 'speaking', 'Full Speaking Simulation (Parts 1–3) With Strict Examiner Feedback', 'Official IELTS Speaking Band Descriptors', 'Kerangka Minggu 63 (Bulan 15): Simulasi Speaking 11–14 menit lengkap dengan evaluasi ketat 4 kriteria (FC, LR, GRA, P).'),
(3, 15, 64, 1, 'grammar', 'Common Mistakes Surgery: Passive Voice, Comparisons & Word Choice', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 13–18', 'Kerangka Minggu 64 (Bulan 15): Membersihkan kesalahan halus pada struktur perbandingan (than that of, far more prevalent) dan bentuk pasif.'),
(3, 15, 65, 1, 'review', 'Quarter 5 Boss Fight: First Full-Length Timed Simulation (120+ Menit)', 'Quarterly Boss Fight #5 — Year 2 Full Simulation', 'Kerangka Minggu 65 (Akhir Kuartal 5): Simulasi penuh pertama Tahun 2 (Listening, Reading, Writing Task 1 & 2, Speaking) + laporan diagnostik Band 8.0.'),

-- ---- FASE 3: BULAN 16 (Minggu 66–69) ----
(3, 16, 66, 1, 'vocabulary', 'C1 Topic Lexis: Climate Policy, Energy Transition & Biodiversity', 'Cambridge Vocabulary for IELTS Advanced — Units 13–16', 'Kerangka Minggu 66 (Bulan 16): Kolokasi ilmiah dan kebijakan lingkungan untuk Writing Task 2 dan Speaking Part 3.'),
(3, 16, 67, 1, 'writing', 'Writing Task 1 Mixed Charts: Synthesizing Two Data Sources Smoothly', 'Collins Writing for IELTS + Band 8.0 Models', 'Kerangka Minggu 67 (Bulan 16): Strategi menggabungkan 2 grafik berbeda (misalnya table + pie chart) dalam 20 menit secara kohesif.'),
(3, 16, 68, 1, 'reading', 'High-Speed Passage 3 Accuracy: Pushing From 32/40 to 36+/40', 'Cambridge Vocabulary for IELTS Advanced — Reading Drills', 'Kerangka Minggu 68 (Bulan 16): Memangkas waktu baca Passage 1–2 menjadi 32 menit agar punya 28 menit penuh untuk akurasi Passage 3.'),
(3, 16, 69, 1, 'listening', 'High-Accuracy Section 3 & 4 Clinics: Zero Spelling & Plural Slips', 'IELTS Common Mistakes for Bands 6.0–7.0 — Listening Audit', 'Kerangka Minggu 69 (Bulan 16): Membasmi kehilangan poin konyol pada akhiran jamak (-s), ejaan akademik, dan batas kata.'),

-- ---- FASE 3: BULAN 17 (Minggu 70–73) ----
(3, 17, 70, 1, 'vocabulary', 'C1 Topic Lexis: Law, Crime, Ethics & Governance', 'Cambridge Vocabulary for IELTS Advanced — Units 17–20', 'Kerangka Minggu 70 (Bulan 17): Kosakata hukum, rehabilitasi, pencegahan kriminalitas, dan tata kelola pemerintahan.'),
(3, 17, 71, 1, 'writing', 'Timed Writing Clinic: 60-Minute Task 1 + Task 2 Stamina & Proofreading', '100 Real Band 7, 8 + 9 Writing Task 2 Essay Samples', 'Kerangka Minggu 71 (Bulan 17): Menulis tuntas 400+ kata total dalam 55 menit dan menyisakan 5 menit khusus untuk proofreading Error Log.'),
(3, 17, 72, 1, 'speaking', 'Idiomatic Precision Without Clichés: Natural C1 Spoken Register', 'Official IELTS Speaking Band Descriptors', 'Kerangka Minggu 72 (Bulan 17): Menggunakan ungkapan idiomatik natural (a double-edged sword, in the long run, tip the balance) tanpa terasa dipaksakan.'),
(3, 17, 73, 1, 'grammar', 'Final Common Mistakes Sweep & Personal Error Log Zeroing', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 19–25', 'Kerangka Minggu 73 (Bulan 17): Menyapu bersih seluruh pola error berulang yang tercatat di database Error Log pribadimu.'),

-- ---- FASE 3: BULAN 18 (Minggu 74–78 · Kuartal 6 / Akhir Fase 3) ----
(3, 18, 74, 1, 'vocabulary', 'C1 Topic Lexis: Arts, Heritage, Space & Future Cities', 'Cambridge Vocabulary for IELTS Advanced — Units 21–25', 'Kerangka Minggu 74 (Bulan 18): Melengkapi bank topik langka yang kerap muncul di Writing Task 2 dan Speaking Part 3.'),
(3, 18, 75, 1, 'writing', 'Band 8.0 Rewriting Lab: Upgrading Past Band 6.5–7.0 Drafts', 'BandEight Personal Writing Archive', 'Kerangka Minggu 75 (Bulan 18): Menulis ulang 2 esai lama dari Tahun 1 menjadi standar Band 8.0+ dan membandingkan peningkatan presisi.'),
(3, 18, 76, 1, 'speaking', 'Intonation, Contrastive Stress & Academic Debate Fluency', 'Speaking Band 8.0 Clinic', 'Kerangka Minggu 76 (Bulan 18): Mengasah fitur prosodi (pitch, stress, chunking) untuk mengamankan skor Pronunciation 8.0.'),
(3, 18, 77, 1, 'reading', 'Diagnostic Accuracy Check: Stabilizing 35–37/40 Across Unseen Texts', 'IELTS Ready — Academic Practice', 'Kerangka Minggu 77 (Bulan 18): Uji konsistensi Reading & Listening sebelum memasuki fase simulasi Cambridge IELTS 18–21.'),
(3, 18, 78, 1, 'review', 'Quarter 6 Boss Fight: End of Phase 3 Full Simulation (165 Menit)', 'Quarterly Boss Fight #6 — Band 8.0 Readiness Gate', 'Kerangka Minggu 78 (Akhir Fase 3 / Bulan 18): Simulasi penuh 2 jam 45 menit untuk memverifikasi kesiapan masuk Fase 4.'),

-- ---- FASE 4: BULAN 19 (Minggu 79–82 · Cambridge IELTS 18) ----
(4, 19, 79, 1, 'reading', 'Cambridge IELTS 18 — Test 1: Timed Execution & Deep Error Forensics', 'Cambridge IELTS 18 Academic — Test 1', 'Kerangka Minggu 79 (Bulan 19): Eksekusi Test 1 penuh secara terukur, dilanjutkan bedah forensik setiap kesalahan Listening, Reading, dan Writing.'),
(4, 19, 80, 1, 'listening', 'Cambridge IELTS 18 — Test 2: Distractor Analysis & Section 4 Mastery', 'Cambridge IELTS 18 Academic — Test 2', 'Kerangka Minggu 80 (Bulan 19): Menjaga stabilitas skor Listening 36–38/40 dan Reading 36–38/40 pada soal resmi terbaru.'),
(4, 19, 81, 1, 'writing', 'Cambridge IELTS 18 — Test 3: Writing Task 1 & 2 Under Strict 60-Min Clock', 'Cambridge IELTS 18 Academic — Test 3', 'Kerangka Minggu 81 (Bulan 19): Penilaian ketat penguji IELTS pada Task 1 & Task 2 serta revisi kalimat hingga level Band 8.0+.'),
(4, 19, 82, 1, 'speaking', 'Cambridge IELTS 18 — Test 4: Full Mock & Speaking Part 1–3 Review', 'Cambridge IELTS 18 Academic — Test 4', 'Kerangka Minggu 82 (Bulan 19): Penyelesaian buku Cambridge 18 beserta rekap tren skor 4 skill bulan ini.'),

-- ---- FASE 4: BULAN 20 (Minggu 83–86 · Cambridge IELTS 19) ----
(4, 20, 83, 1, 'reading', 'Cambridge IELTS 19 — Test 1: Passage 3 Inference & Speed Calibration', 'Cambridge IELTS 19 Academic — Test 1', 'Kerangka Minggu 83 (Bulan 20): Kalibrasi kecepatan membaca pada teks riset kompleks Cambridge 19 tanpa mengorbankan akurasi.'),
(4, 20, 84, 1, 'writing', 'Cambridge IELTS 19 — Test 2: High-Precision Writing & Self-Proofreading', 'Cambridge IELTS 19 Academic — Test 2', 'Kerangka Minggu 84 (Bulan 20): Menguji ketahanan akurasi grammar di bawah tekanan waktu ujian sesungguhnya.'),
(4, 20, 85, 1, 'listening', 'Cambridge IELTS 19 — Test 3: Sustaining Focus Across All 40 Questions', 'Cambridge IELTS 19 Academic — Test 3', 'Kerangka Minggu 85 (Bulan 20): Mengelola fokus mental 30 menit penuh tanpa kehilangan konsentrasi di pertanyaan 25–40.'),
(4, 20, 86, 1, 'speaking', 'Cambridge IELTS 19 — Test 4: Spontaneous Part 3 Depth & Pronunciation', 'Cambridge IELTS 19 Academic — Test 4', 'Kerangka Minggu 86 (Bulan 20): Evaluasi kelancaran, variasi leksikal, dan intonasi di akhir buku Cambridge 19.'),

-- ---- FASE 4: BULAN 21 (Minggu 87–91 · Kuartal 7 · Cambridge IELTS 20) ----
(4, 21, 87, 1, 'reading', 'Cambridge IELTS 20 — Test 1: Full Timed Mock & Error Classification', 'Cambridge IELTS 20 Academic — Test 1', 'Kerangka Minggu 87 (Bulan 21): Simulasi soal terbaru Cambridge 20 dengan klasifikasi error (timing vs vocabulary vs logic).'),
(4, 21, 88, 1, 'writing', 'Cambridge IELTS 20 — Test 2: Task 1 & 2 Examiner Rubric Calibration', 'Cambridge IELTS 20 Academic — Test 2', 'Kerangka Minggu 88 (Bulan 21): Evaluasi ketat memastikan Task Achievement/Response dan Coherence konsisten di Band 7.5–8.0.'),
(4, 21, 89, 1, 'listening', 'Cambridge IELTS 20 — Test 3: Zero-Slip Execution (Target 37+/40)', 'Cambridge IELTS 20 Academic — Test 3', 'Kerangka Minggu 89 (Bulan 21): Latihan presisi tinggi mengejar konsistensi Band 8.5–9.0 pada Listening dan Reading.'),
(4, 21, 90, 1, 'speaking', 'Cambridge IELTS 20 — Test 4: High-Stakes Mock Interview Simulation', 'Cambridge IELTS 20 Academic — Test 4', 'Kerangka Minggu 90 (Bulan 21): Simulasi wawancara Speaking penuh tanpa jeda dengan evaluasi komprehensif.'),
(4, 21, 91, 1, 'review', 'Quarter 7 Boss Fight: Full 165-Minute Exam Dress Rehearsal #1', 'Quarterly Boss Fight #7 — Full Exam Stamina Test', 'Kerangka Minggu 91 (Akhir Kuartal 7): Simulasi ujian penuh 2 jam 45 menit + analisis celah terakhir menuju Band 8.0 stabil.'),

-- ---- FASE 4: BULAN 22 (Minggu 92–95 · Cambridge IELTS 21) ----
(4, 22, 92, 1, 'reading', 'Cambridge IELTS 21 — Test 1: Latest Official Format Benchmark', 'Cambridge IELTS 21 Academic — Test 1', 'Kerangka Minggu 92 (Bulan 22): Simulasi soal termutakhir Cambridge IELTS 21 untuk memvalidasi kesiapan di format terkini.'),
(4, 22, 93, 1, 'writing', 'Cambridge IELTS 21 — Test 2: Closing Any Gap Between Band 7.5 & 8.0', 'Cambridge IELTS 21 Academic — Test 2', 'Kerangka Minggu 93 (Bulan 22): Bedah mikro pada akurasi kalimat dan kohesi paragraf agar skor Writing stabil di 7.5–8.0.'),
(4, 22, 94, 1, 'listening', 'Cambridge IELTS 21 — Test 3: Multi-Skill Endurance Under Exam Conditions', 'Cambridge IELTS 21 Academic — Test 3', 'Kerangka Minggu 94 (Bulan 22): Menjaga fokus penuh dari Listening menit ke-1 hingga Writing menit ke-165.'),
(4, 22, 95, 1, 'speaking', 'Cambridge IELTS 21 — Test 4: Calm Delivery Under Pressure', 'Cambridge IELTS 21 Academic — Test 4', 'Kerangka Minggu 95 (Bulan 22): Menjaga tempo bicara tenang, jernih, dan argumentatif di seluruh bagian Speaking.'),

-- ---- FASE 4: BULAN 23 (Minggu 96–99 · Targeted Weakness Polish) ----
(4, 23, 96, 1, 'writing', 'Targeted Clinic #1: Weakest Writing Task Type Surgery', 'IELTS Ready & British Council Official Practice', 'Kerangka Minggu 96 (Bulan 23): Fokus khusus pada tipe esai atau grafik Task 1 yang secara historis mencatat skor terendah di rapor.'),
(4, 23, 97, 1, 'reading', 'Targeted Clinic #2: Hardest Reading Question Types (TFNG & Matching)', 'British Council & IELTS.org Free Practice Tests', 'Kerangka Minggu 97 (Bulan 23): Memastikan tidak ada satu pun tipe soal Reading yang bisa menggoyahkan target 36–38/40.'),
(4, 23, 98, 1, 'speaking', 'Targeted Clinic #3: Unfamiliar Abstract Topics in Speaking Part 3', 'Official IELTS Speaking Band Descriptors', 'Kerangka Minggu 98 (Bulan 23): Melatih ketenangan saat mendapat topik tak terduga di Part 3 dengan struktur berpikir cepat.'),
(4, 23, 99, 1, 'review', 'Complete Personal Error Log Audit (23-Month Retrospective)', 'BandEight Personal Error Log Archive', 'Kerangka Minggu 99 (Bulan 23): Tinjauan menyeluruh seluruh pola kesalahan selama 23 bulan untuk memastikan semua kategori kritis sudah berstatus mastered.'),

-- ---- FASE 4: BULAN 24 (Minggu 100–104 · Kuartal 8 · Final Taper & Exam Readiness) ----
(4, 24, 100, 1, 'listening', 'Full Mock Exam #1: Computer/Paper Exam Timing Simulation', 'IELTS.org & British Council Official Mock', 'Kerangka Minggu 100 (Bulan 24): Simulasi ujian penuh mengikuti jadwal jam ujian resmi untuk menyinkronkan ritme fokus.'),
(4, 24, 101, 1, 'writing', 'Full Mock Exam #2: Writing & Speaking Final Calibration', 'IELTS Ready Premium / Official Sample Benchmarks', 'Kerangka Minggu 101 (Bulan 24): Kalibrasi akhir strategi manajemen waktu 20+40 menit Writing dan 14 menit Speaking.'),
(4, 24, 102, 1, 'reading', 'Full Mock Exam #3: Peak Stamina & Consistency Verification', 'Cambridge IELTS 18–21 Selected Re-Test', 'Kerangka Minggu 102 (Bulan 24): Memastikan skor stabil di kisaran Overall Band 8.0–8.5 secara beruntun.'),
(4, 24, 103, 1, 'review', 'Pre-Exam Taper Week: Light Review, Sleep Hygiene & Calm Confidence', 'BandEight Final Week Protocol', 'Kerangka Minggu 103 (Bulan 24): Mengurangi beban latihan berat; hanya membaca ulang catatan inti, 20 kolokasi andalan, dan menjaga kualitas istirahat.'),
(4, 24, 104, 1, 'review', 'Quarter 8 Final Boss Fight & IELTS Academic Band 8.0 Graduation', 'Quarterly Boss Fight #8 — Final Readiness Verification', 'Kerangka Minggu 104 (Akhir Bulan 24): Verifikasi akhir kesiapan ujian resmi IELTS Academic Band 8.0. Kamu siap melangkah ke ruang ujian dengan tenang dan presisi.')

on conflict (phase, month_number, week_number, day_of_week)
do update set
  skill_focus = excluded.skill_focus,
  title = excluded.title,
  reference_source = excluded.reference_source,
  content_markdown = excluded.content_markdown;

