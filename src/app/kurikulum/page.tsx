import type { Metadata } from "next";
import { Layers } from "lucide-react";
import { CurriculumExplorer } from "@/components/curriculum/curriculum-explorer";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { CurriculumModule } from "@/types/database";

export const metadata: Metadata = {
  title: "Kurikulum",
};

export default async function KurikulumPage() {
  let modules: CurriculumModule[] = [];
  let dataSource: "supabase" | "preview" = "preview";
  let completedModuleIds: string[] = [];
  let currentDayIndex = 1;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const [modulesRes, userRes] = await Promise.all([
        supabase
          .from("curriculum_modules")
          .select(
            "id, phase, month_number, week_number, day_of_week, skill_focus, title, reference_source, content_markdown, created_at"
          )
          .order("phase", { ascending: true })
          .order("month_number", { ascending: true })
          .order("week_number", { ascending: true })
          .order("day_of_week", { ascending: true }),
        supabase.auth.getUser(),
      ]);

      if (!modulesRes.error && modulesRes.data && modulesRes.data.length > 0) {
        modules = modulesRes.data as CurriculumModule[];
        dataSource = "supabase";
      }

      const user = userRes.data.user;
      if (user) {
        const [profileRes, completedRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("current_day_index")
            .eq("id", user.id)
            .maybeSingle(),
          supabase
            .from("study_sessions")
            .select("module_id")
            .eq("user_id", user.id)
            .eq("status", "completed")
            .not("module_id", "is", null),
        ]);

        currentDayIndex = Math.min(
          730,
          Math.max(1, profileRes.data?.current_day_index ?? 1)
        );

        if (completedRes.data) {
          const uniqueIds = new Set<string>();
          for (const row of completedRes.data) {
            if (row.module_id) uniqueIds.add(row.module_id);
          }
          completedModuleIds = [...uniqueIds];
        }
      }
    } catch {
      // Keep clean preview mode if tables are not yet created
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
        <Layers className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
        <span className="font-mono tabular-nums">
          24 Bulan · 104 Minggu · 4 Fase
        </span>
      </div>

      <h1 className="mt-2">Peta Kurikulum 2 Tahun</h1>
      <p className="reading-prose mt-2 text-ink-secondary">
        Jalur belajar mandiri IELTS Academic Band 8.0. Kamu bebas menyelesaikan
        lebih dari satu materi per hari sesuai ritme belajarmu — progres materi
        langsung maju tanpa harus menunggu hari esok.
      </p>

      <CurriculumExplorer
        modules={modules}
        dataSource={dataSource}
        completedModuleIds={completedModuleIds}
        currentDayIndex={currentDayIndex}
      />
    </div>
  );
}
