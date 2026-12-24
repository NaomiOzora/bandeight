"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Headphones,
  Link2,
  Loader2,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { EditorialAudioPlayer } from "@/components/studio/editorial-audio-player";
import { cn } from "@/lib/utils";
import type { AudioOverview } from "@/types/database";

interface AudioOverviewTabProps {
  initialItems: AudioOverview[];
  currentUserId: string | null;
}

export function AudioOverviewTab({
  initialItems,
  currentUserId,
}: AudioOverviewTabProps) {
  const [items, setItems] = useState<AudioOverview[]>(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialItems[0]?.id ?? null
  );
  const [phaseFilter, setPhaseFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [showAddForm, setShowAddForm] = useState(initialItems.length === 0);

  // Add Form State
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [gdriveInput, setGdriveInput] = useState("");
  const [durationLabel, setDurationLabel] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeTrack =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const filteredItems =
    phaseFilter === 0
      ? items
      : items.filter((item) => item.phase === phaseFilter);

  async function handleAddSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim() || !gdriveInput.trim()) {
      setErrorMsg("Judul dan Link/File ID Google Drive wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          phase,
          gdriveInput: gdriveInput.trim(),
          durationLabel: durationLabel.trim() || undefined,
          description: description.trim() || undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        item?: AudioOverview;
        persisted?: boolean;
        error?: string;
      };

      if (!res.ok || !data.item) {
        setErrorMsg(data.error || "Gagal menambahkan Audio Overview.");
        return;
      }

      setItems((prev) => [data.item!, ...prev]);
      setSelectedId(data.item.id);
      setTitle("");
      setGdriveInput("");
      setDurationLabel("");
      setDescription("");
      setShowAddForm(false);
      setSuccessMsg(
        data.persisted
          ? "Audio Overview tersimpan dan siap diputar."
          : "Audio Overview ditambahkan dalam mode pratinjau lokal."
      );
    } catch {
      setErrorMsg("Koneksi gagal saat menyimpan Audio Overview.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/audio?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error || "Gagal menghapus Audio Overview.");
        return;
      }
      setItems((prev) => {
        const remaining = prev.filter((item) => item.id !== id);
        if (selectedId === id) {
          setSelectedId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    } catch {
      setErrorMsg("Terjadi kendala saat menghapus audio.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Editorial Audio Player */}
      {activeTrack && <EditorialAudioPlayer track={activeTrack} />}

      {/* Toolbar: Phase Filter + Toggle Add Form */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter fase audio"
          className="flex flex-wrap items-center gap-1.5"
        >
          {([0, 1, 2, 3, 4] as const).map((p) => {
            const active = phaseFilter === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPhaseFilter(p)}
                className={cn(
                  "min-h-[44px] rounded-lg border px-3 text-[13px] transition-colors duration-150 ease-out cursor-pointer",
                  active
                    ? "border-accent-primary bg-accent-soft font-medium text-accent-primary"
                    : "border-border-subtle bg-surface text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                )}
              >
                {p === 0 ? "Semua" : `Fase ${p}`}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>{showAddForm ? "Tutup Form" : "Tambah Audio"}</span>
        </button>
      </div>

      {/* Feedback Banners */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3.5 text-[13px] text-status-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-accent-primary/30 bg-accent-soft p-3.5 text-[13px] text-accent-primary"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Add Audio Overview Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-border-subtle bg-surface p-5 space-y-4"
        >
          <div>
            <h2>Tambah Audio Overview (Google Drive)</h2>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Unggah file MP3 Audio Overview NotebookLM ke Google Drive, lalu
              tempel tautan berbagi atau File ID-nya di bawah ini.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="audio-title"
                className="mb-1.5 block text-[13px] font-medium text-ink-primary"
              >
                Judul Episode
              </label>
              <input
                id="audio-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Fase 1 — Bedah Subject-Verb Agreement & Articles"
                className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas px-3.5 text-[14.5px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="audio-phase"
                className="mb-1.5 block text-[13px] font-medium text-ink-primary"
              >
                Fase Kurikulum
              </label>
              <select
                id="audio-phase"
                value={phase}
                onChange={(e) =>
                  setPhase(Number(e.target.value) as 1 | 2 | 3 | 4)
                }
                className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas px-3 text-[14.5px] text-ink-primary focus:border-accent-primary focus:outline-none"
              >
                <option value={1}>Fase 1 (Bulan 1–6)</option>
                <option value={2}>Fase 2 (Bulan 7–12)</option>
                <option value={3}>Fase 3 (Bulan 13–18)</option>
                <option value={4}>Fase 4 (Bulan 19–24)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="audio-gdrive"
              className="mb-1.5 block text-[13px] font-medium text-ink-primary"
            >
              Link atau File ID Google Drive
            </label>
            <div className="relative">
              <Link2
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                strokeWidth={1.75}
              />
              <input
                id="audio-gdrive"
                type="text"
                required
                value={gdriveInput}
                onChange={(e) => setGdriveInput(e.target.value)}
                placeholder="https://drive.google.com/file/d/1AbCd.../view atau 1AbCd..."
                className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas py-2 pr-3.5 pl-10 font-mono text-[13.5px] text-ink-primary placeholder:font-sans placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="audio-desc"
                className="mb-1.5 block text-[13px] font-medium text-ink-primary"
              >
                Catatan Singkat (Opsional)
              </label>
              <input
                id="audio-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan topik atau bab buku referensi"
                className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas px-3.5 text-[14.5px] text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="audio-duration"
                className="mb-1.5 block text-[13px] font-medium text-ink-primary"
              >
                Durasi (Opsional)
              </label>
              <input
                id="audio-duration"
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="12:40"
                className="min-h-[44px] w-full rounded-lg border border-border-subtle bg-canvas px-3.5 font-mono text-[14px] tabular-nums text-ink-primary placeholder:text-ink-secondary/75 focus:border-accent-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-border-subtle bg-canvas px-4 text-[13.5px] text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-5 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              )}
              <span>Simpan Audio</span>
            </button>
          </div>
        </form>
      )}

      {/* Audio Playlist */}
      <section aria-label="Daftar Audio Overview" className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-border-subtle bg-surface p-6 text-center">
            <Headphones
              className="mx-auto h-6 w-6 text-ink-secondary"
              strokeWidth={1.75}
            />
            <p className="mt-2 text-[14.5px] font-medium text-ink-primary">
              Belum ada Audio Overview di kategori ini
            </p>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Klik &ldquo;Tambah Audio&rdquo; untuk menghubungkan file MP3 dari
              Google Drive tanpa membebani kuota storage.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = activeTrack?.id === item.id;
            const canDelete =
              !currentUserId || item.user_id === currentUserId || item.id.startsWith("local-");

            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border bg-surface p-4 transition-colors duration-150 ease-out",
                  isSelected
                    ? "border-accent-primary bg-accent-soft/40"
                    : "border-border-subtle hover:bg-subtle/60"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                >
                  <span
                    className={cn(
                      "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ease-out",
                      isSelected
                        ? "border-accent-primary bg-accent-primary text-canvas"
                        : "border-border-subtle bg-canvas text-ink-primary"
                    )}
                  >
                    <Play className="ml-0.5 h-4 w-4" strokeWidth={1.75} />
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-secondary">
                      <span className="rounded bg-subtle px-2 py-0.5 font-medium text-ink-primary">
                        Fase {item.phase}
                      </span>
                      {item.duration_label && (
                        <span className="font-mono tabular-nums">
                          {item.duration_label}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[14.5px] font-medium text-ink-primary">
                      {item.title}
                    </p>
                  </div>
                </button>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    aria-label={`Hapus ${item.title}`}
                    className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-status-error disabled:opacity-50 cursor-pointer"
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

