"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "icon" | "labeled";
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  className,
}: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  const label = isDark ? "Warm Charcoal" : "Warm Paper";
  const ariaLabel = isDark
    ? "Ganti ke Mode Terang (Warm Paper)"
    : "Ganti ke Mode Gelap (Warm Charcoal)";

  if (variant === "labeled") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={cn(
          "flex w-full min-h-[44px] items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas px-3 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer",
          className
        )}
      >
        <span className="flex items-center gap-2.5">
          {isDark ? (
            <Moon className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
          ) : (
            <Sun className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
          )}
          <span>{mounted ? label : "Tema"}</span>
        </span>
        <span className="text-[12px] text-ink-secondary">
          {mounted ? (isDark ? "Malam" : "Siang") : ""}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn(
        "inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />
      ) : (
        <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      )}
    </button>
  );
}

