"use client";

import { useState } from "react";
import { Headphones, Mic } from "lucide-react";
import { AudioOverviewTab } from "@/components/studio/audio-overview-tab";
import { SpeakingPracticeTab } from "@/components/studio/speaking-practice-tab";
import { cn } from "@/lib/utils";
import type { AudioOverview } from "@/types/database";
import type { SpeakingCueCard } from "@/types/studio";

interface StudioWorkspaceProps {
  initialAudioItems: AudioOverview[];
  currentUserId: string | null;
  defaultCueCard: SpeakingCueCard;
  allCueCards: SpeakingCueCard[];
}

export function StudioWorkspace({
  initialAudioItems,
  currentUserId,
  defaultCueCard,
  allCueCards,
}: StudioWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"audio" | "speaking">("audio");

  return (
    <div className="mt-6 space-y-5">
      {/* Clean 2-Tab Editorial Switcher (44px+ touch targets) */}
      <div
        role="tablist"
        aria-label="Pilih mode Studio"
        className="grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-surface p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "audio"}
          onClick={() => setActiveTab("audio")}
          className={cn(
            "flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 text-[13.5px] font-medium transition-colors duration-150 ease-out cursor-pointer",
            activeTab === "audio"
              ? "bg-accent-soft text-accent-primary"
              : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
          )}
        >
          <Headphones className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Audio Overview</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "speaking"}
          onClick={() => setActiveTab("speaking")}
          className={cn(
            "flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 text-[13.5px] font-medium transition-colors duration-150 ease-out cursor-pointer",
            activeTab === "speaking"
              ? "bg-accent-soft text-accent-primary"
              : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
          )}
        >
          <Mic className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Speaking Practice</span>
        </button>
      </div>

      {activeTab === "audio" ? (
        <AudioOverviewTab
          initialItems={initialAudioItems}
          currentUserId={currentUserId}
        />
      ) : (
        <SpeakingPracticeTab
          defaultCueCard={defaultCueCard}
          allCueCards={allCueCards}
        />
      )}
    </div>
  );
}

