import type { Metadata } from "next";
import { Headphones } from "lucide-react";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import {
  SPEAKING_CUE_CARDS,
  resolveSpeakingCueCard,
} from "@/lib/studio/speaking-prompts";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { AudioOverview, CurriculumModule } from "@/types/database";

export const metadata: Metadata = {
  title: "Studio",
};

export default async function StudioPage() {
  let audioItems: AudioOverview[] = [];
  let currentUserId: string | null = null;
  let activeModule: CurriculumModule | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        currentUserId = user.id;

        const [audioRes, completedCountRes, modulesRes] = await Promise.all([
          supabase
            .from("audio_overviews")
            .select("*")
            .order("phase", { ascending: true })
            .order("created_at", { ascending: false }),
          supabase
            .from("study_sessions")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id)
            .eq("status", "completed"),
          supabase
            .from("curriculum_modules")
            .select("*")
            .order("phase", { ascending: true })
            .order("month_number", { ascending: true })
            .order("week_number", { ascending: true })
            .order("day_of_week", { ascending: true })
            .limit(35),
        ]);

        if (audioRes.data) {
          audioItems = audioRes.data as AudioOverview[];
        }

        if (modulesRes.data && modulesRes.data.length > 0) {
          const list = modulesRes.data as CurriculumModule[];
          const idx = Math.min(
            list.length - 1,
            completedCountRes.count ?? 0
          );
          activeModule = list[idx] ?? list[0];
        }
      }
    } catch {
      // Fallback gracefully when DB tables are not yet created
    }
  }

  const defaultCueCard = resolveSpeakingCueCard(activeModule);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
        <Headphones className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
        <span>Listening & Speaking Lab</span>
      </div>

      <h1 className="mt-2">Studio Audio & Speaking</h1>
      <p className="reading-prose mt-2 text-ink-secondary">
        Putar Audio Overview dari Google Drive dengan scrubbing mulus, atau
        latihan Speaking Part 2 selama 2 menit dengan evaluasi AI tanpa
        membebani kuota storage.
      </p>

      <StudioWorkspace
        initialAudioItems={audioItems}
        currentUserId={currentUserId}
        defaultCueCard={defaultCueCard}
        allCueCards={SPEAKING_CUE_CARDS}
      />
    </div>
  );
}
