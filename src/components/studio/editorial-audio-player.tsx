"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
} from "lucide-react";
import type { AudioOverview } from "@/types/database";

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

interface EditorialAudioPlayerProps {
  track: AudioOverview;
}

function formatAudioSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function EditorialAudioPlayer({ track }: EditorialAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const playbackRate = SPEED_OPTIONS[speedIndex];
  const audioSrc = `/api/audio/${encodeURIComponent(track.gdrive_file_id)}`;

  // Reset player state cleanly only when the selected track changes
  useEffect(() => {
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);

    const el = audioRef.current;
    if (el) {
      el.pause();
      el.load();
    }
  }, [track.id, track.gdrive_file_id]);

  // Apply playback rate changes smoothly without interrupting playback
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;

    setAudioError(null);
    if (el.paused) {
      try {
        setIsBuffering(true);
        await el.play();
        setIsPlaying(true);
      } catch {
        setAudioError(
          "Audio belum bisa diputar. Pastikan file MP3 di Google Drive berstatus 'Anyone with the link' atau sudah dibagikan ke Service Account."
        );
        setIsPlaying(false);
      } finally {
        setIsBuffering(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, []);

  const skipBy = useCallback((deltaSeconds: number) => {
    const el = audioRef.current;
    if (!el) return;
    const maxDur = Number.isFinite(el.duration) ? el.duration : Infinity;
    const next = Math.max(0, Math.min(maxDur, el.currentTime + deltaSeconds));
    el.currentTime = next;
    setCurrentTime(next);
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedIndex((prev) => {
      const nextIdx = (prev + 1) % SPEED_OPTIONS.length;
      if (audioRef.current) {
        audioRef.current.playbackRate = SPEED_OPTIONS[nextIdx];
      }
      return nextIdx;
    });
  }, []);

  // Media Session API for iOS Lock Screen & Android Notification Controls
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: "BandEight Audio Overview",
        album: `Fase ${track.phase} · IELTS Academic Band 8.0`,
        artwork: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      });

      navigator.mediaSession.setActionHandler("play", () => {
        void audioRef.current?.play();
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        audioRef.current?.pause();
      });
      navigator.mediaSession.setActionHandler("seekbackward", (details) => {
        skipBy(-(details.seekOffset ?? 15));
      });
      navigator.mediaSession.setActionHandler("seekforward", (details) => {
        skipBy(details.seekOffset ?? 15);
      });
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (
          audioRef.current &&
          typeof details.seekTime === "number" &&
          Number.isFinite(details.seekTime)
        ) {
          audioRef.current.currentTime = details.seekTime;
          setCurrentTime(details.seekTime);
        }
      });
    } catch {
      // Some browsers restrict partial MediaSession handlers
    }

    return () => {
      try {
        navigator.mediaSession.setActionHandler("play", null);
        navigator.mediaSession.setActionHandler("pause", null);
        navigator.mediaSession.setActionHandler("seekbackward", null);
        navigator.mediaSession.setActionHandler("seekforward", null);
        navigator.mediaSession.setActionHandler("seekto", null);
      } catch {
        // ignore cleanup errors
      }
    };
  }, [track.title, track.phase, skipBy]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    try {
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
      if (
        "setPositionState" in navigator.mediaSession &&
        Number.isFinite(duration) &&
        duration > 0
      ) {
        navigator.mediaSession.setPositionState({
          duration,
          playbackRate,
          position: Math.min(currentTime, duration),
        });
      }
    } catch {
      // ignore unsupported position state
    }
  }, [isPlaying, duration, playbackRate, currentTime]);

  return (
    <section
      aria-label="Pemutar Audio Overview"
      className="rounded-xl border border-border-subtle bg-surface p-5"
    >
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          setDuration(Number.isFinite(el.duration) ? el.duration : 0);
          el.playbackRate = playbackRate;
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setIsBuffering(false);
          setAudioError(
            "Stream audio gagal dimuat dari Google Drive. Periksa kembali File ID dan izin akses file."
          );
        }}
      />

      {/* Track Info */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[12.5px] text-accent-primary">
            <Volume2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="font-medium">Fase {track.phase} · Audio Overview</span>
          </div>
          <h2 className="mt-1 truncate">{track.title}</h2>
          {track.description && (
            <p className="mt-1 text-[13.5px] text-ink-secondary">
              {track.description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`Kecepatan putar ${playbackRate}x, ketuk untuk ubah`}
          className="inline-flex h-[44px] min-w-[56px] shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-canvas px-2.5 font-mono text-[13px] font-medium tabular-nums text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
        >
          {playbackRate}x
        </button>
      </div>

      {/* Scrubber Bar */}
      <div className="mt-5">
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.5}
          value={duration > 0 ? Math.min(currentTime, duration) : 0}
          disabled={duration <= 0}
          aria-label="Posisi putar audio"
          onChange={(e) => {
            const next = Number(e.target.value);
            setCurrentTime(next);
            if (audioRef.current) {
              audioRef.current.currentTime = next;
            }
          }}
          className="h-2 w-full cursor-pointer accent-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="mt-1.5 flex items-center justify-between font-mono text-[12px] tabular-nums text-ink-secondary">
          <span>{formatAudioSeconds(currentTime)}</span>
          <span>
            {duration > 0
              ? formatAudioSeconds(duration)
              : track.duration_label || "--:--"}
          </span>
        </div>
      </div>

      {/* Transport Controls (44px+ touch targets) */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => skipBy(-15)}
          aria-label="Mundur 15 detik"
          className="inline-flex h-[44px] min-w-[64px] items-center justify-center gap-1 rounded-lg border border-border-subtle bg-canvas px-3 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
          <span className="font-mono text-[12px] tabular-nums">15s</span>
        </button>

        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
          className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-accent-primary text-canvas transition-colors duration-150 ease-out hover:bg-accent-hover cursor-pointer"
        >
          {isBuffering ? (
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.75} />
          ) : isPlaying ? (
            <Pause className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <Play className="ml-0.5 h-5 w-5" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={() => skipBy(15)}
          aria-label="Maju 15 detik"
          className="inline-flex h-[44px] min-w-[64px] items-center justify-center gap-1 rounded-lg border border-border-subtle bg-canvas px-3 text-[13px] font-medium text-ink-primary transition-colors duration-150 ease-out hover:bg-subtle cursor-pointer"
        >
          <span className="font-mono text-[12px] tabular-nums">15s</span>
          <RotateCw className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {audioError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-status-error/40 bg-subtle p-3 text-[13px] text-status-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{audioError}</span>
        </div>
      )}
    </section>
  );
}
