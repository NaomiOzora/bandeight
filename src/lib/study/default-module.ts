import type { CurriculumModule } from "@/types/database";

export const DEFAULT_FALLBACK_MODULE: CurriculumModule = {
  id: "fallback-w1-d1",
  phase: 1,
  month_number: 1,
  week_number: 1,
  day_of_week: 1,
  skill_focus: "grammar",
  title: "Head Nouns & Subject-Verb Agreement in Complex Clauses",
  reference_source:
    "Cambridge Grammar for IELTS — Unit 1 (Present Tenses & Agreement)",
  created_at: "2026-01-01T00:00:00.000Z",
  content_markdown: `## Grammar Surgery (15 Menit)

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
3. *The rise in housing prices, combined with stagnant wages, have delayed homeownership.*`,
};

