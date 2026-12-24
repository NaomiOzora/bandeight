"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  AlertCircle,
  BookOpen,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { EditorialMarkdown } from "@/components/learn/editorial-markdown";
import { cn } from "@/lib/utils";
import type { TutorMessage } from "@/types/learn";

interface AiTutorDrawerProps {
  open: boolean;
  onClose?: () => void;
  moduleTitle: string;
  moduleContent: string;
  recentErrorsCount: number;
  mode?: "drawer" | "inline";
  className?: string;
}

const QUICK_PROMPTS = [
  "Jelaskan aturan inti materi ini dengan 1 contoh tambahan level Band 8.0.",
  "Cek kalimat latihan saya dan jelaskan perbaikannya dalam Bahasa Indonesia.",
  "Beri saya 1 kalimat salah bertema materi ini untuk saya perbaiki.",
];

export function AiTutorDrawer({
  open,
  onClose,
  moduleTitle,
  moduleContent,
  recentErrorsCount,
  mode = "drawer",
  className,
}: AiTutorDrawerProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mode !== "drawer" || !open || !onClose) return;
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mode, open, onClose]);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: TutorMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleTitle,
          moduleContent,
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setError(data.error || "Gagal mendapatkan jawaban dari AI Tutor.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply!,
        },
      ]);
    } catch {
      setError("Koneksi ke AI Tutor terputus. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  }

  if (mode === "drawer" && !open) return null;

  const panelContent = (
    <div
      className={cn(
        mode === "inline"
          ? "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface"
          : "flex h-dvh w-full max-w-[440px] flex-col border-l border-border-subtle bg-surface",
        className
      )}
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-subtle px-4 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-accent-primary">
            <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>AI Tutor · Bilingual Cerdas</span>
          </div>
          <p className="mt-0.5 truncate text-[12px] text-ink-secondary">
            Fokus: {moduleTitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              aria-label="Ulangi percakapan"
              title="Ulangi percakapan"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
          {mode === "drawer" && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel AI Tutor"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary cursor-pointer"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {/* Context Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border-subtle bg-canvas px-4 py-1.5 text-[12px] text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen
            className="h-3.5 w-3.5 text-accent-primary"
            strokeWidth={1.75}
          />
          <span>Terkunci pada materi aktif</span>
        </span>
        <span className="font-mono tabular-nums">
          {recentErrorsCount} error dipantau
        </span>
      </div>

      {/* Messages Area */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <div className="space-y-3.5">
            <div className="rounded-lg border border-border-subtle bg-canvas p-3.5 text-[13.5px] text-ink-primary">
              <p className="font-serif text-[15.5px] font-medium">
                Butuh bedah kalimat atau contoh tambahan?
              </p>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Kirim kalimat latihanmu dalam bahasa Inggris atau tanyakan aturan
                materi ini. Penjelasan disampaikan dalam Bahasa Indonesia dengan
                contoh C1 Academic.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-medium text-ink-secondary">
                Pertanyaan cepat
              </p>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={loading}
                  className="flex min-h-[44px] w-full items-center rounded-lg border border-border-subtle bg-surface px-3 py-2 text-left text-[13px] text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === "user"
                  ? "ml-6 rounded-xl border border-accent-primary/25 bg-accent-soft px-3.5 py-2.5 text-[14px] text-ink-primary"
                  : "mr-2 rounded-xl border border-border-subtle bg-canvas px-3.5 py-3"
              }
            >
              <p className="mb-1 text-[11.5px] font-medium text-ink-secondary">
                {msg.role === "user" ? "Kamu" : "BandEight AI Tutor"}
              </p>
              {msg.role === "user" ? (
                <p className="whitespace-pre-wrap leading-[1.6]">
                  {msg.content}
                </p>
              ) : (
                <EditorialMarkdown content={msg.content} compact />
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="mr-2 flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-4 py-3 text-[13px] text-ink-secondary">
            <Loader2
              className="h-4 w-4 animate-spin text-accent-primary"
              strokeWidth={1.75}
            />
            <span>Menyusun penjelasan...</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.75}
            />
            <span>{error}</span>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className={cn(
          "shrink-0 border-t border-border-subtle bg-surface p-2.5",
          mode === "drawer" && "pb-[calc(12px+env(safe-area-inset-bottom,0px))]"
        )}
      >
        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pertanyaan atau tempel kalimat latihanmu..."
            disabled={loading}
            className="min-h-[44px] max-h-24 flex-1 resize-none rounded-lg border border-border-subtle bg-canvas px-3 py-2.5 text-[13.5px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Kirim pesan ke AI Tutor"
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg bg-accent-primary text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </form>
    </div>
  );

  if (mode === "inline") {
    return panelContent;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink-primary/25 transition-opacity duration-150 ease-out"
      role="dialog"
      aria-modal="true"
      aria-label="BandEight AI Tutor"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {panelContent}
    </div>
  );
}
