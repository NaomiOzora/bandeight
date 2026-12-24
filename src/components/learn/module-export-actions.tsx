"use client";

import { useState } from "react";
import {
  Check,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  X,
} from "lucide-react";
import {
  buildModuleExportFilename,
  buildModuleExportMarkdown,
  buildNotebookLmVideoPrompt,
} from "@/lib/study/export-module";
import type { CurriculumModule } from "@/types/database";

interface ModuleExportActionsProps {
  module: CurriculumModule;
  materialIndex?: number;
  /** When true, downloads via /api/modules/[id]/export so full content_json is included even on lightweight list pages */
  useApiDownload?: boolean;
  variant?: "full" | "compact";
}

function triggerClientMarkdownDownload(markdown: string, filename: string) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for iOS Safari / restricted contexts
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ModuleExportActions({
  module,
  materialIndex,
  useApiDownload = false,
  variant = "full",
}: ModuleExportActionsProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [notebookPanelOpen, setNotebookPanelOpen] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);

  const promptText = buildNotebookLmVideoPrompt(module, materialIndex);
  const filename = buildModuleExportFilename(module, materialIndex);

  function handleDownload() {
    if (useApiDownload && !module.id.startsWith("fallback-")) {
      const anchor = document.createElement("a");
      anchor.href = `/api/modules/${encodeURIComponent(module.id)}/export`;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } else {
      const md = buildModuleExportMarkdown(module, materialIndex);
      triggerClientMarkdownDownload(md, filename);
    }

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  }

  async function handlePrepareNotebookLm() {
    handleDownload();
    const ok = await copyTextSafe(promptText);
    setPromptCopied(ok);
    setNotebookPanelOpen(true);
  }

  async function handleCopyPromptOnly() {
    const ok = await copyTextSafe(promptText);
    setPromptCopied(ok);
    if (ok) {
      window.setTimeout(() => setPromptCopied(false), 2500);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownload}
          className={
            variant === "compact"
              ? "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-[12.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              : "inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
          }
        >
          {downloaded ? (
            <Check
              className="h-4 w-4 text-accent-primary"
              strokeWidth={1.75}
            />
          ) : (
            <Download className="h-4 w-4 text-accent-primary" strokeWidth={1.75} />
          )}
          <span>{downloaded ? "Modul Terunduh (.md)" : "Unduh Modul (.md)"}</span>
        </button>

        <button
          type="button"
          onClick={() => void handlePrepareNotebookLm()}
          className={
            variant === "compact"
              ? "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3 text-[12.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
              : "inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-3.5 text-[13.5px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
          }
        >
          <Clapperboard
            className="h-4 w-4 text-accent-primary"
            strokeWidth={1.75}
          />
          <span>Siapkan Video NotebookLM</span>
        </button>
      </div>

      {notebookPanelOpen && (
        <div
          role="region"
          aria-label="Panduan Video Overview NotebookLM"
          className="rounded-xl border border-border-subtle bg-surface p-4 text-[13px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-ink-primary">
                Siap diunggah ke Google NotebookLM (Video 5–10 Menit)
              </p>
              <p className="mt-1 text-ink-secondary">
                File{" "}
                <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[12px] text-ink-primary">
                  {filename}
                </code>{" "}
                sudah diunduh
                {promptCopied
                  ? " dan prompt otomatis sudah tersalin ke clipboard."
                  : ". Salin prompt di bawah ini sebelum membuka NotebookLM."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNotebookPanelOpen(false)}
              aria-label="Tutup panduan NotebookLM"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors duration-150 ease-out hover:bg-subtle hover:text-ink-primary cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <ol className="mt-3 list-decimal space-y-1 pl-5 text-ink-secondary">
            <li>
              Klik <strong className="text-ink-primary">Buka NotebookLM</strong>{" "}
              di bawah lalu buat notebook baru (atau pakai notebook BandEight).
            </li>
            <li>
              Pilih <strong className="text-ink-primary">Add sources</strong> →
              unggah file <code className="font-mono text-[12px]">.md</code>{" "}
              yang baru terunduh.
            </li>
            <li>
              Klik{" "}
              <strong className="text-ink-primary">
                Studio → Video Overview → Customize
              </strong>
              , lalu tempel (<code className="font-mono text-[12px]">Ctrl+V</code>{" "}
              / Paste) prompt di bawah ini.
            </li>
          </ol>

          <div className="mt-3 rounded-lg border border-border-subtle bg-canvas p-3">
            <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap font-sans text-[12.5px] leading-[1.6] text-ink-primary">
              {promptText}
            </pre>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a
              href="https://notebooklm.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent-primary px-4 text-[13.5px] font-medium text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover"
            >
              <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
              <span>Buka NotebookLM</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopyPromptOnly()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3.5 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
            >
              {promptCopied ? (
                <Check
                  className="h-4 w-4 text-accent-primary"
                  strokeWidth={1.75}
                />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{promptCopied ? "Prompt Tersalin" : "Salin Ulang Prompt"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

