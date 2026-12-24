-- ============================================================================
-- BandEight — Seed Blueprint 104 Minggu (public.curriculum_syllabus)
-- Memetakan seluruh 24 Bulan / 4 Fase belajar IELTS Academic Band 8.0
-- tanpa pengulangan topik, terikat langsung pada buku referensi utama.
-- ============================================================================

insert into public.curriculum_syllabus (
  week_number,
  phase,
  month_number,
  theme_title,
  grammar_topic,
  vocabulary_topic,
  ielts_skill_focus,
  primary_book_reference
)
values
-- ===================== FASE 1: BULAN 1–6 (MINGGU 1–26) =====================
-- Bulan 1 (Minggu 1–4)
(1, 1, 1, 'Urbanisation & Agreement Foundations', 'Subject-Verb Agreement in Complex Noun Phrases', 'Urban Infrastructure & Transit Collocations', 'Grammar Surgery & Core Accuracy', 'Cambridge Grammar for IELTS — Unit 1'),
(2, 1, 1, 'Education & Determiner Precision', 'Definite, Indefinite & Zero Articles with Abstract Nouns', 'Higher Education & Research Collocations', 'Article Precision in Academic Prose', 'Cambridge Grammar for IELTS — Unit 7'),
(3, 1, 1, 'Technology Shifts & Time Anchors', 'Present Perfect vs Past Simple & Past Perfect', 'Technology & Innovation Collocations', 'Academic Timeline Reporting', 'Cambridge Grammar for IELTS — Units 3–4'),
(4, 1, 1, 'Environmental Policy & Subordination', 'Relative Clauses, Contrast Clauses & Academic Passive', 'Climate & Public Policy Collocations', 'Complex Clauses Without Run-Ons', 'Cambridge Grammar for IELTS — Units 18, 20 & 22'),

-- Bulan 2 (Minggu 5–8)
(5, 1, 2, 'Public Health & Verb Complementation', 'Gerunds vs Infinitives in Academic Verbs', 'Public Health & Healthcare Systems Lexis', 'Accurate Verb Patterns in Writing', 'Cambridge Grammar for IELTS — Unit 15'),
(6, 1, 2, 'Global Economics & Clause Punctuation', 'Commas, Semicolons & Eliminating Comma Splices', 'Macroeconomics & Fiscal Policy Collocations', 'Sentence Boundary Precision', 'Cambridge Grammar for IELTS — Unit 21'),
(7, 1, 2, 'Media Literacy & Dependent Prepositions', 'Dependent Prepositions (Verb/Noun/Adj + Prep)', 'Information Ecosystem & Media Bias Lexis', 'Collocational Preposition Accuracy', 'English Vocabulary in Use: Advanced — Units 5–6'),
(8, 1, 2, 'Demographic Change & Cohesive Reference', 'Pronouns, Demonstratives & Summary Nouns (this/these)', 'Ageing Populations & Migration Lexis', 'Smooth Lexical Cohesion', 'Cambridge Grammar for IELTS — Unit 24'),

-- Bulan 3 (Minggu 9–13 · Kuartal 1)
(9, 1, 3, 'Scientific Inquiry & Concise Clauses', 'Present & Past Participle Clauses (No Dangling Modifiers)', 'Scientific Method & Evidence Lexis', 'Academic Sentence Compression', 'Cambridge Grammar for IELTS — Unit 19'),
(10, 1, 3, 'Resource Inequality & Quantifiers', 'Quantifiers, Determiners & Countability (fewer vs less)', 'Wealth Distribution & Welfare Collocations', 'Quantitative Precision for Task 1/2', 'Cambridge Grammar for IELTS — Unit 8'),
(11, 1, 3, 'Multi-Accent Academic Immersion', 'Reported Speech & Academic Attribution Verbs', 'Academic Lecture Signposting Expressions', 'UK/AUS/US Multi-Accent Listening', 'Collins COBUILD Key Words for IELTS Book 1'),
(12, 1, 3, 'Quarter 1 Boss Fight — Foundation Gate', 'Comprehensive Audit: SVA, Articles, Tenses & Clauses', 'Month 1–3 Core Academic Collocations Review', '45-Min Quarterly Boss Fight #1', 'Cambridge Grammar for IELTS — Units 1–24 Review'),
(13, 1, 3, 'Post-Boss Fight Diagnostic & Consolidation', 'Targeted Repair of Top Quarter 1 Error Log Patterns', 'Paraphrasing Academic Abstracts', 'Error Forensics & Spaced Repetition', 'English Vocabulary in Use: Advanced — Units 18–19'),

-- Bulan 4 (Minggu 14–17)
(14, 1, 4, 'Policy Trade-Offs & Conditionals', 'Conditionals Type 2 & 3 for Hypothetical Arguments', 'Governance & Regulatory Reform Collocations', 'Hypothetical Reasoning in Task 2', 'Cambridge Grammar for IELTS — Unit 17'),
(15, 1, 4, 'Formal Inversion & Academic Register', 'Inverted Conditionals (Had..., Should..., Were...)', 'Diplomacy & International Cooperation Lexis', 'Band 8.0 Grammatical Range Control', 'Cambridge Grammar for IELTS — Units 17 & 25'),
(16, 1, 4, 'Causality & Evidence Networks', 'Cause-and-Effect Subordinators & Prepositional Links', 'Causality Verbs (precipitate, stem from, yield)', 'Cause-Effect Paragraph Architecture', 'English Vocabulary in Use: Advanced — Units 30–31'),
(17, 1, 4, 'Work & Society Spontaneous Fluency', 'Future Forms & Predictions (will, likely to, set to)', 'Labour Markets & Remote Work Lexis', 'Speaking Part 1 to Part 3 Extension', 'Collins COBUILD Key Words for IELTS Book 1'),

-- Bulan 5 (Minggu 18–21)
(18, 1, 5, 'Academic Caution & Epistemic Hedging', 'Modals of Speculation & Academic Hedging', 'Probability & Qualification Expressions', 'Avoiding Over-Generalization', 'Cambridge Grammar for IELTS — Units 13–14'),
(19, 1, 5, 'Dense Academic Style & Nominalisation', 'Nominalisation: Turning Clauses into Noun Phrases', 'Abstract Process & Institutional Nouns', 'C1 Academic Register Elevation', 'Cambridge Grammar for IELTS — Unit 25'),
(20, 1, 5, 'Science & Economics Longform Reading', 'Complex Noun Modification & Appositives', 'Economic Trends & Empirical Findings Lexis', '600-Word Academic Reading Stamina', 'English Vocabulary in Use: Advanced — Units 35–36'),
(21, 1, 5, 'Comparative Evidence & Nuance', 'Comparative & Superlative Structures (far more, than that of)', 'Contrast & Trade-Off Academic Lexis', 'Balanced Comparative Paragraphs', 'Cambridge Grammar for IELTS — Unit 10'),

-- Bulan 6 (Minggu 22–26 · Kuartal 2)
(22, 1, 6, 'Rhetorical Focus & Information Flow', 'Cleft Sentences & Fronting for Emphasis', 'Persuasive Academic Framing Expressions', 'Sentence Variety & Topic Focus', 'Cambridge Grammar for IELTS — Unit 25'),
(23, 1, 6, 'Academic Lectures & Rapid Note-Taking', 'Ellipsis & Substitution in Spoken Academic English', 'Signposting Transitions in Long Talks', '5-Minute Unsubtitled Lecture Tracking', 'Collins COBUILD Key Words for IELTS Book 1'),
(24, 1, 6, 'Quarter 2 Boss Fight — End of Phase 1', 'Full C1 Foundation Grammar Audit (Months 1–6)', 'Globalisation, Media & Culture C1 Lexis', '45-Min Quarterly Boss Fight #2', 'English Vocabulary in Use: Advanced — Units 40–42'),
(25, 1, 6, 'Pronunciation & Prosody Refinement', 'Spoken Clause Rhythm, Linking & Thought Groups', 'Natural Spoken Discourse Markers', 'Speaking Clarity & Word Stress', 'Cambridge Grammar for IELTS — Spoken Fluency Review'),
(26, 1, 6, 'Phase 1 Mastery Synthesis & Bridge', 'Zeroing Phase 1 Recurring Grammar Leaks', 'Review of Top 60 C1 Academic Collocations', 'Phase 1 -> Phase 2 Transition Audit', 'Cambridge Grammar for IELTS — Diagnostic Test'),

-- ===================== FASE 2: BULAN 7–12 (MINGGU 27–52) =====================
-- Bulan 7 (Minggu 27–30)
(27, 2, 7, 'IELTS Academic Reading Architecture', 'Complex Clause Parsing Under Reading Time Pressure', 'Academic Synonym & Paraphrase Families', 'Reading Skimming, Scanning & Timing', 'The Official Cambridge Guide to IELTS — Reading Ch. 1–2'),
(28, 2, 7, 'True / False / Not Given Logic', 'Negation, Quantifiers & Qualification Traps (only, rarely)', 'Degree Adverbs & Restriction Signals', 'TFNG & YNNG Precision Strategy', 'The Official Cambridge Guide to IELTS — Reading Ch. 3'),
(29, 2, 7, 'Listening Sections 1 & 2 Distractors', 'Spoken Self-Correction & Tense Shifts in Dialogues', 'Everyday Institutional & Campus Vocabulary', 'Zero-Error Listening Sections 1–2', 'The Official Cambridge Guide to IELTS — Listening Ch. 1–2'),
(30, 2, 7, 'Open-Loop Paraphrase Mastery', 'Active-to-Passive Paraphrase Transformations', 'High-Frequency IELTS Reading Paraphrases', 'Meaning-Based Paraphrase Decoding', 'The Key to IELTS Success — Pauline Cullen'),

-- Bulan 8 (Minggu 31–34)
(31, 2, 8, 'Matching Headings & Main Ideas', 'Topic Sentence vs Supporting Detail Structure', 'Abstract Heading Nouns (impact, emergence, critique)', 'Matching Headings Without Keyword Traps', 'The Official Cambridge Guide to IELTS — Reading Ch. 4'),
(32, 2, 8, 'Summary, Table & Diagram Completion', 'Predicting Word Class & Grammatical Fit in Gaps', 'Technical & Process Description Lexis', 'Gap-Fill Accuracy & Word Limits', 'IELTS Liz — Reading Strategies'),
(33, 2, 8, 'Listening Section 3 Academic Dialogues', 'Agreement, Disagreement & Modal Hedging in Speech', 'Academic Research & Assignment Lexis', 'Tracking Multi-Speaker Attitudes', 'The Official Cambridge Guide to IELTS — Listening Ch. 3'),
(34, 2, 8, 'Maps, Plans & Listening Multiple Choice', 'Spatial Prepositions & Directional Passive Verbs', 'Urban Layout & Architectural Features Lexis', 'Listening Map Orientation & MCQ Elimination', 'The Official Cambridge Guide to IELTS — Listening Ch. 4'),

-- Bulan 9 (Minggu 35–39 · Kuartal 3)
(35, 2, 9, 'Listening Section 4 Academic Monologues', 'Signposting Clauses in Extended Monologues', 'Biology, History & Archaeology Lecture Lexis', 'Sustained Focus Across Section 4', 'The Official Cambridge Guide to IELTS — Listening Ch. 5'),
(36, 2, 9, 'Quarter 3 Boss Fight — Receptive Skills Gate', 'Inference & Writer Attitude Clauses in Passage 3', 'Academic Reporting Verbs (assert, refute, concede)', '45-Min Quarterly Boss Fight #3', 'The Official Cambridge Guide to IELTS — Reading Ch. 5–6'),
(37, 2, 9, 'Passage 3 Inference & Writer Claims', 'Concessive & Evaluative Adverbs in Argument Texts', 'Nuanced Opinion & Critique Vocabulary', 'Mastering Passage 3 High-Difficulty Qs', 'The Key to IELTS Success — Reading Clinics'),
(38, 2, 9, 'Timed Receptive Mini-Mock & Forensics', 'Grammar Fit Verification for Blank Completions', 'Cross-Topic Academic Collocation Audit', 'Timed 2-Passage + 2-Section Analysis', 'The Official Cambridge Guide to IELTS — Practice Set'),
(39, 2, 9, 'Bridging Receptive to Productive Skills', 'Converting Reading Structures into Writing Models', 'Academic Data & Trend Vocabulary Preview', 'Transition to Writing & Speaking Format', 'The Official Cambridge Guide to IELTS — Skills Bridge'),

-- Bulan 10 (Minggu 40–43)
(40, 2, 10, 'Writing Task 1: Dynamic Charts & Trends', 'Verb + Adverb vs Adjective + Noun Trend Structures', 'Dynamic Change Lexis (plummet, plateau, surge)', 'Task 1 Overview & Logical Grouping', 'Collins Writing for IELTS (2nd Ed) — Units 1–3'),
(41, 2, 10, 'Writing Task 1: Static Tables & Pie Charts', 'Proportional Comparisons & Superlative Precision', 'Fraction, Proportion & Ranking Lexis', 'Static Data Synthesis Without Listing', 'Collins Writing for IELTS (2nd Ed) — Units 4–5'),
(42, 2, 10, 'Writing Task 1: Spatial Maps Over Time', 'Past Passive & Present Perfect Passive for Changes', 'Redevelopment & Spatial Orientation Lexis', 'Describing Urban & Site Maps Clearly', 'IELTS Liz & IELTS Advantage — Task 1 Maps'),
(43, 2, 10, 'Writing Task 1: Natural & Industrial Processes', 'Sequencing Clauses & Passive Process Chains', 'Manufacturing & Biological Stage Verbs', 'Cohesive Process Diagram Reporting', 'Collins Writing for IELTS (2nd Ed) — Unit 6'),

-- Bulan 11 (Minggu 44–47)
(44, 2, 11, 'Writing Task 2: Opinion (Agree/Disagree)', 'Thesis Clarity & Concession Subordination', 'Argumentation & Stance Collocations', 'Consistent Position Across All Paragraphs', 'IELTS Advantage — Task 2 Essay Architecture'),
(45, 2, 11, 'Writing Task 2: Discussion & Adv/Disadv', 'Balanced Clause Pairing (While X..., Y...)', 'Weighing Merit & Drawback Expressions', 'Objective Balance + Clear Own Opinion', 'Collins Writing for IELTS (2nd Ed) — Units 7–9'),
(46, 2, 11, 'Writing Task 2: Problem/Solution & Two-Part', 'Modal Recommendations & Conditional Outcomes', 'Policy Intervention & Root-Cause Lexis', 'Full Coverage of Multi-Part Prompts', 'Collins Writing for IELTS (2nd Ed) — Units 10–11'),
(47, 2, 11, '5-Minute Essay Planning & Idea Depth', 'Complex Sentences Built From Concrete Examples', 'Specific Topic Examples & Evidence Phrases', 'Eliminating Vague Generic Arguments', 'The Key to IELTS Success — Writing Planning'),

-- Bulan 12 (Minggu 48–52 · Kuartal 4 / Akhir Tahun 1)
(48, 2, 12, 'Quarter 4 Boss Fight — Year 1 Milestone', 'Full 4-Skill Format Integration & Grammar Check', 'Year 1 High-Value Academic Vocabulary Audit', '45-Min Quarterly Boss Fight #4 (Year 1 Gate)', 'The Official Cambridge Guide to IELTS — Year 1 Audit'),
(49, 2, 12, 'Speaking Part 1 Natural Fluency', 'Natural Contractions, Tense Accuracy & Preferences', 'Everyday Idiomatic Yet Natural Expressions', 'Spontaneous 2–3 Sentence Part 1 Turns', 'Collins Speaking for IELTS — Units 1–4'),
(50, 2, 12, 'Speaking Part 2 Narrative Structure', 'Past Narrative Tenses & Descriptive Relative Clauses', 'Vivid Descriptive & Reflective Adjectives', 'Full 2-Minute Part 2 Coherence', 'Collins Speaking for IELTS — Units 5–8'),
(51, 2, 12, 'Speaking Part 3 Abstract Discussion', 'Speculative Conditionals & Societal Comparisons', 'Abstract Policy & Trend Discussion Lexis', 'Analytical Part 3 Extended Responses', 'Collins Speaking for IELTS — Units 9–12'),
(52, 2, 12, 'Year 1 Complete Retrospective & Calibration', 'Auditing All Year 1 Error Logs Before Phase 3', 'Phase 2 Core Strategy Consolidation', 'End-of-Year-1 Readiness Review', 'The Official Cambridge Guide to IELTS — Full Review'),

-- ===================== FASE 3: BULAN 13–18 (MINGGU 53–78) =====================
-- Bulan 13 (Minggu 53–56)
(53, 3, 13, 'Breaking the Band 6.5 Accuracy Ceiling', 'Countable/Uncountable & SVA Micro-Leaks', 'Precision vs Over-Complicated Word Choice', 'High-Frequency Error Elimination', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 1–6'),
(54, 3, 13, 'Natural C1 Lexical Resource Clinic', 'Collocational Grammar (Verb/Adj + Noun Patterns)', 'Register-Accurate Academic Collocations', 'Band 8.0 Lexical Precision', 'Cambridge Vocabulary for IELTS Advanced — Units 1–4'),
(55, 3, 13, 'Deconstructing Official Band 8.0 Writing', 'Error-Free Clause Ratio Analysis (Band 7 vs 8)', 'Cohesive Devices vs Lexical Referencing', 'Official British Council Rubric Mastery', 'Official IELTS Writing Band Descriptors + IELTS Advantage'),
(56, 3, 13, 'Speaking Part 3 Under Examiner Scrutiny', 'Self-Correction Minimisation & Complex Spoken Syntax', 'Natural Buying-Time & Framing Phrases', 'Speaking Fluency & Coherence Band 8.0', 'Official IELTS Speaking Band Descriptors'),

-- Bulan 14 (Minggu 57–60)
(57, 3, 14, 'Error-Free Complex Clauses Clinic', 'Subordinate, Relative & Participial Precision', 'Precision Academic Connectors (non-cliche)', 'Majority Error-Free Sentences Drill', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 7–12'),
(58, 3, 14, 'Invisible Cohesion & Thematic Progression', 'Given-New Information Ordering Across Sentences', 'Lexical Chains & Referential Cohesion', 'Coherence & Cohesion Band 8.0', '100 Real Band 7, 8 + 9 IELTS Writing Task 2 Samples'),
(59, 3, 14, 'Topic Lexis: Public Health & Ageing', 'Hedging Causality in Medical & Social Data', 'Epidemiology, Prevention & Longevity Lexis', 'Task 2 & Speaking Part 3 Health Topics', 'Cambridge Vocabulary for IELTS Advanced — Units 5–8'),
(60, 3, 14, 'Quarter 5 Boss Fight — First Full Year 2 Sim', 'Comprehensive Productive Grammar Under Time', 'Task 1 Key-Feature Selection Language', '120-Min Quarterly Boss Fight #5', 'IELTS Advantage — Band 8.0 Task 1 & 2 Clinic'),

-- Bulan 15 (Minggu 61–65 · Kuartal 5)
(61, 3, 15, 'Topic Lexis: Economy & Automation', 'Conditional Policy Impacts & Economic Comparisons', 'Fiscal Policy, Automation & Mobility Lexis', 'Writing Task 2 Economic Depth', 'Cambridge Vocabulary for IELTS Advanced — Units 9–12'),
(62, 3, 15, 'Argument Depth & Nuanced Reasoning', 'Concession-Refutation Paragraph Architecture', 'Nuanced Evaluative Adjectives & Verbs', 'Task Response Band 8.0 Precision', '100 Real Band 7, 8 + 9 IELTS Writing Task 2 Samples'),
(63, 3, 15, 'Full Speaking Simulation (Parts 1–3)', 'Spontaneous Tense Shifting Across 3 Speaking Parts', 'Topic-Adaptive C1 Spoken Lexis', 'Full 14-Minute Speaking Examiner Audit', 'Official IELTS Speaking Band Descriptors'),
(64, 3, 15, 'Common Mistakes Surgery: Passives & Comparisons', 'Parallelism, Comparisons & Academic Passive Errors', 'Easily Confused Academic Word Pairs', 'Surgical Proofreading Habits', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 13–18'),
(65, 3, 15, 'Post-Simulation Deep Error Forensics', 'Repairing Top Weaknesses From Boss Fight #5', 'Upgrading Band 6.5 Sentences to Band 8.0', 'Personalised Weakness Repair Cycle', 'IELTS Common Mistakes for Bands 6.0–7.0 — Review'),

-- Bulan 16 (Minggu 66–69)
(66, 3, 16, 'Topic Lexis: Climate & Energy Transition', 'Complex Cause-Effect & Mitigation Structures', 'Decarbonisation, Grids & Ecology Collocations', 'Science & Environment Band 8.0 Writing', 'Cambridge Vocabulary for IELTS Advanced — Units 13–16'),
(67, 3, 16, 'Writing Task 1 Mixed Charts Synthesis', 'Integrating Two Data Sources Without Repetition', 'Cross-Chart Comparison Expressions', '20-Minute Mixed Chart Mastery', 'Collins Writing for IELTS + Band 8.0 Models'),
(68, 3, 16, 'High-Speed Passage 3 Accuracy (36+/40)', 'Deconstructing Dense Academic Syntax Rapidly', 'Academic Research & Psychology Lexis', 'Pushing Reading to Band 8.5–9.0', 'Cambridge Vocabulary for IELTS Advanced — Reading Drills'),
(69, 3, 16, 'Zero-Slip Listening Section 3 & 4 Clinic', 'Plural -s, Word Forms & Grammatical Gap Checks', 'Academic Lecture Spelling & Distractor Cues', 'Pushing Listening to Band 8.5–9.0', 'IELTS Common Mistakes for Bands 6.0–7.0 — Listening Audit'),

-- Bulan 17 (Minggu 70–73)
(70, 3, 17, 'Topic Lexis: Law, Ethics & Governance', 'Modal Obligations, Rights & Legal Passives', 'Rehabilitation, Legislation & Ethics Lexis', 'Abstract Governance Essays & Debates', 'Cambridge Vocabulary for IELTS Advanced — Units 17–20'),
(71, 3, 17, '60-Minute Writing Stamina & 5-Min Proofread', 'Systematic Error-Log Proofreading Checklist', 'Avoiding Repetition Across 400+ Words', 'Full 60-Min Task 1 + Task 2 Execution', '100 Real Band 7, 8 + 9 IELTS Writing Task 2 Samples'),
(72, 3, 17, 'Quarter 6 Boss Fight — Phase 3 Readiness Gate', 'Zero-Tolerance Basic Grammar Accuracy Audit', 'Natural C1 Spoken Idiomatic Register', '150-Min Quarterly Boss Fight #6', 'Official IELTS Writing & Speaking Band Descriptors'),
(73, 3, 17, 'Final Common Mistakes Sweep', 'Eliminating Residual Preposition & Article Slips', 'High-Precision Academic Phrasing', 'Personal Error Log Zeroing Sprint', 'IELTS Common Mistakes for Bands 6.0–7.0 — Units 19–25'),

-- Bulan 18 (Minggu 74–78 · Kuartal 6 / Akhir Fase 3)
(74, 3, 18, 'Topic Lexis: Arts, Heritage & Future Cities', 'Descriptive Modifiers & Cultural Nuance Clauses', 'Heritage, Urban Design & Creativity Lexis', 'Handling Uncommon IELTS Topics Calmly', 'Cambridge Vocabulary for IELTS Advanced — Units 21–25'),
(75, 3, 18, 'Band 8.0 Rewriting Lab (Year 1 vs Year 2)', 'Upgrading Past Essays to Majority Error-Free', 'Replacing Generic Words With C1 Collocations', 'Self-Editing to Examiner Standards', '100 Real Band 7, 8 + 9 IELTS Writing Task 2 Samples'),
(76, 3, 18, 'Pronunciation, Contrastive Stress & Rhythm', 'Intonation for Concession, Contrast & Emphasis', 'Natural Academic Debate Transitions', 'Securing Pronunciation Band 8.0', 'Official IELTS Speaking Band Descriptors'),
(77, 3, 18, 'Receptive Consistency Check (36–38/40)', 'Fast Grammatical Verification in Gap-Fills', 'Unseen Academic Passage Paraphrase Speed', 'Stabilising Receptive Band 8.5+', 'IELTS Ready — British Council Practice'),
(78, 3, 18, 'Phase 3 Graduation & Phase 4 Launchpad', 'Complete Grammar Accuracy Readiness Audit', 'Full 25-Unit Advanced Vocabulary Synthesis', 'Phase 3 -> Phase 4 Exam Transition', 'Cambridge Vocabulary for IELTS Advanced — Final Review'),

-- ===================== FASE 4: BULAN 19–24 (MINGGU 79–104) =====================
-- Bulan 19 (Minggu 79–82 · Cambridge IELTS 18)
(79, 4, 19, 'Cambridge IELTS 18 — Test 1 Full Execution', 'Error Forensics on Timed Writing Task 1 & 2', 'Test 1 Academic Reading/Listening Lexis Extraction', 'Full Timed Mock + Deep Review', 'Cambridge IELTS 18 Academic — Test 1'),
(80, 4, 19, 'Cambridge IELTS 18 — Test 2 Precision Audit', 'Eliminating Time-Pressure Grammar Slips', 'Test 2 Distractor & Paraphrase Mining', 'Listening & Reading 36–38/40 Target', 'Cambridge IELTS 18 Academic — Test 2'),
(81, 4, 19, 'Cambridge IELTS 18 — Test 3 Writing Clinic', 'Strict GRA Band 8.0 Clause Calibration', 'Test 3 Topic-Specific C1 Collocations', '60-Min Writing Strict Examiner Audit', 'Cambridge IELTS 18 Academic — Test 3'),
(82, 4, 19, 'Cambridge IELTS 18 — Test 4 & Monthly Review', 'Spoken Accuracy Under Mock Interview Pressure', 'Test 4 Speaking Part 3 Lexical Range', 'Full 4-Skill Score Trend Synthesis', 'Cambridge IELTS 18 Academic — Test 4'),

-- Bulan 20 (Minggu 83–86 · Cambridge IELTS 19)
(83, 4, 20, 'Cambridge IELTS 19 — Test 1 Passage 3 Speed', 'Complex Syntax Decoding in Research Passages', 'Test 1 Academic Vocabulary Consolidation', 'Reading Pacing & Inference Accuracy', 'Cambridge IELTS 19 Academic — Test 1'),
(84, 4, 20, 'Cambridge IELTS 19 — Test 2 Writing Stamina', 'Error-Free Complex Sentences Under Clock', 'Test 2 Cohesive Lexical Referencing', 'Writing Band 7.5–8.0 Consistency', 'Cambridge IELTS 19 Academic — Test 2'),
(85, 4, 20, 'Cambridge IELTS 19 — Test 3 Listening Endurance', 'Spoken Grammar Cues in Sections 3 & 4', 'Test 3 Lecture Signposting Review', 'Sustained 40-Question Concentration', 'Cambridge IELTS 19 Academic — Test 3'),
(86, 4, 20, 'Cambridge IELTS 19 — Test 4 Speaking Depth', 'Complex Conditional & Hedged Spoken Syntax', 'Test 4 Abstract Discussion Collocations', 'Speaking Band 7.5–8.0 Calibration', 'Cambridge IELTS 19 Academic — Test 4'),

-- Bulan 21 (Minggu 87–91 · Kuartal 7 · Cambridge IELTS 20)
(87, 4, 21, 'Cambridge IELTS 20 — Test 1 Diagnostic Mock', 'Classifying Timing vs Grammar Errors', 'Test 1 Latest Academic Register Lexis', 'Full Timed Mock Execution', 'Cambridge IELTS 20 Academic — Test 1'),
(88, 4, 21, 'Cambridge IELTS 20 — Test 2 Examiner Calibration', 'Task 1/2 Grammatical Accuracy Zero-Leak Drill', 'Test 2 Precision Paraphrasing Bank', 'Writing Examiner Rubric Audit', 'Cambridge IELTS 20 Academic — Test 2'),
(89, 4, 21, 'Cambridge IELTS 20 — Test 3 Receptive Mastery', 'Eliminating Plural & Spelling Slips', 'Test 3 High-Difficulty Synonym Pairs', 'Target 37+/40 Listening & Reading', 'Cambridge IELTS 20 Academic — Test 3'),
(90, 4, 21, 'Cambridge IELTS 20 — Test 4 Speaking Mock', 'Natural Repair & Prosody Under Pressure', 'Test 4 Spontaneous Topic Lexis', 'High-Stakes Speaking Simulation', 'Cambridge IELTS 20 Academic — Test 4'),
(91, 4, 21, 'Post-Cambridge 20 Weakness Calibration', 'Micro-Audit of Persistent Error Categories', 'Refining Personal Top 30 Collocations', 'Cross-Book Score Stability Check', 'Cambridge IELTS 20 Academic — Full Review'),

-- Bulan 22 (Minggu 92–95 · Cambridge IELTS 21)
(92, 4, 22, 'Cambridge IELTS 21 — Test 1 Latest Format', 'Benchmarking Grammar Accuracy on Latest Prompts', 'Test 1 Contemporary Academic Lexis', 'Latest Official Format Simulation', 'Cambridge IELTS 21 Academic — Test 1'),
(93, 4, 22, 'Cambridge IELTS 21 — Test 2 Band 7.5->8.0 Gap', 'Polishing Cohesion & Sentence Variety', 'Test 2 Lexical Precision Upgrades', 'Closing Final Writing Score Gaps', 'Cambridge IELTS 21 Academic — Test 2'),
(94, 4, 22, 'Cambridge IELTS 21 — Test 3 Full Endurance', 'Maintaining Proofreading Discipline at Min 160', 'Test 3 Cross-Skill Paraphrase Mastery', '165-Minute Stamina Verification', 'Cambridge IELTS 21 Academic — Test 3'),
(95, 4, 22, 'Cambridge IELTS 21 — Test 4 Calm Delivery', 'Clean Grammatical Control in Abstract Part 3', 'Test 4 Confident Spoken Framing', 'Complete Cambridge 18–21 Benchmark', 'Cambridge IELTS 21 Academic — Test 4'),

-- Bulan 23 (Minggu 96–99 · Targeted Clinics)
(96, 4, 23, 'Quarter 7/8 Boss Fight — Full 165-Min Dress Rehearsal', 'Full Exam-Condition Grammar & Timing Proof', 'Active C1 Collocation Deployment Audit', '165-Min Quarterly Boss Fight #7', 'IELTS Ready & British Council Official Mock'),
(97, 4, 23, 'Targeted Clinic #1: Weakest Writing Task Type', 'Eliminating Structural & Accuracy Leaks in Weakest Prompt', 'High-Impact Task-Specific Vocabulary', 'Surgical Writing Band 8.0 Clinic', 'British Council & IELTS.org Free Practice Tests'),
(98, 4, 23, 'Targeted Clinic #2: Hardest Reading & Listening Qs', 'Precision Under Ambiguous TFNG & Matching Traps', 'High-Frequency Academic Distractor Patterns', 'Locking 37–39/40 Receptive Floor', 'British Council & IELTS.org Free Practice Tests'),
(99, 4, 23, 'Targeted Clinic #3: Unfamiliar Speaking Part 3', 'Structured Impromptu Syntax for Unexpected Topics', 'Flexible Hedging & Analytical Lexis', 'Calm Performance Under Surprise Prompts', 'Official IELTS Speaking Band Descriptors'),

-- Bulan 24 (Minggu 100–104 · Kuartal 8 · Final Taper & Exam Readiness)
(100, 4, 24, 'Full Official-Timing Mock Exam #1', 'Real-Time 5-Minute Proofreading Routine', 'Zero-Cliché Academic Lexis Check', 'Full 2h45m Real-Clock Simulation', 'IELTS.org & British Council Official Mock'),
(101, 4, 24, 'Full Official-Timing Mock Exam #2', 'Writing & Speaking Final Calibration', 'Natural Collocation & Cohesion Audit', 'Consecutive Band 8.0 Verification', 'IELTS Ready — Official Full Practice'),
(102, 4, 24, 'Full Official-Timing Mock Exam #3', 'Peak Accuracy Under Full Fatigue', 'Final Receptive & Productive Lexis Check', 'Peak Stamina & Consistency Lock', 'Cambridge IELTS 18–21 Selected Re-Test'),
(103, 4, 24, 'Pre-Exam Taper Week & Calm Confidence', 'Light Review of Personal Error Log (No Cramming)', 'Light Recall of Top 20 Signature Collocations', 'Sleep Hygiene & Mental Readiness', 'BandEight Final Week Protocol'),
(104, 4, 24, 'Quarter 8 Final Boss Fight & Band 8.0 Graduation', 'Final Full-Exam Diagnostic Calibration', 'Complete 24-Month C1 Academic Mastery', '165-Min Quarterly Boss Fight #8 (Graduation)', 'BandEight 2-Year Band 8.0 Capstone')

on conflict (week_number)
do update set
  phase = excluded.phase,
  month_number = excluded.month_number,
  theme_title = excluded.theme_title,
  grammar_topic = excluded.grammar_topic,
  vocabulary_topic = excluded.vocabulary_topic,
  ielts_skill_focus = excluded.ielts_skill_focus,
  primary_book_reference = excluded.primary_book_reference;

