"use client";
import { useMemo } from "react";
import type { Lang } from "@/lib/i18n";
import { formatMidiNote, mod12 } from "@/lib/theory";

export type KeyHighlightTone = "root" | "target" | "selected" | "correct" | "wrong";

export interface KeyHighlight {
  tone: KeyHighlightTone;
  badge?: string;
}

export interface PianoKeyboardProps {
  /** First MIDI note displayed (inclusive). Should ideally be a white key (e.g. 60 = C4). */
  startMidi?: number;
  /** Last MIDI note displayed (inclusive, e.g. 72 = C5). */
  endMidi?: number;
  /** Per-MIDI highlight style and optional badge text. */
  highlights?: Record<number, KeyHighlight>;
  /** Show note names on white keys. */
  showLabels?: boolean;
  lang?: Lang;
  preferFlats?: boolean;
  /** When false, keys are purely visual (not clickable). */
  interactive?: boolean;
  onKeyPress?: (midi: number) => void;
  ariaLabel?: string;
  className?: string;
}

const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
const isWhite = (midi: number) => WHITE_PCS.has(mod12(midi));

const TONE_WHITE: Record<KeyHighlightTone, string> = {
  root: "bg-sky-400 text-zinc-950 border-sky-300",
  target: "bg-violet-400 text-zinc-950 border-violet-300",
  selected: "bg-emerald-400 text-zinc-950 border-emerald-300",
  correct: "bg-green-400 text-zinc-950 border-green-300",
  wrong: "bg-red-500 text-white border-red-400",
};

const TONE_BLACK: Record<KeyHighlightTone, string> = {
  root: "bg-sky-400 text-zinc-950 border-sky-300",
  target: "bg-violet-400 text-zinc-950 border-violet-300",
  selected: "bg-emerald-400 text-zinc-950 border-emerald-300",
  correct: "bg-green-400 text-zinc-950 border-green-300",
  wrong: "bg-red-500 text-white border-red-400",
};

/**
 * Reusable interactive (or display-only) piano keyboard.
 * Designed to fit cleanly in 360px mobile screens without horizontal scrolling.
 */
export function PianoKeyboard({
  startMidi = 60,
  endMidi = 72,
  highlights = {},
  showLabels = false,
  lang = "es",
  preferFlats = false,
  interactive = true,
  onKeyPress,
  ariaLabel = "Teclado de piano",
  className = "",
}: PianoKeyboardProps) {
  const { whites, blacks } = useMemo(() => {
    const w: { midi: number; index: number }[] = [];
    const b: { midi: number; whiteIndexAfter: number }[] = [];
    for (let m = startMidi; m <= endMidi; m++) {
      if (isWhite(m)) {
        w.push({ midi: m, index: w.length });
      } else {
        b.push({ midi: m, whiteIndexAfter: w.length });
      }
    }
    return { whites: w, blacks: b };
  }, [startMidi, endMidi]);

  const whiteCount = Math.max(1, whites.length);
  const blackWidthPct = (62 / whiteCount);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`relative flex h-24 w-full select-none overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-1 sm:h-28 ${className}`}
    >
      <div className="relative flex h-full w-full">
        {whites.map((k) => {
          const hl = highlights[k.midi];
          const label = formatMidiNote(k.midi, lang, preferFlats);
          const cls = hl
            ? TONE_WHITE[hl.tone]
            : interactive
              ? "bg-zinc-200 text-zinc-700 border-zinc-800 hover:bg-white active:bg-zinc-300"
              : "bg-zinc-200 text-zinc-600 border-zinc-800";

          return (
            <button
              key={k.midi}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onKeyPress?.(k.midi)}
              aria-label={formatMidiNote(k.midi, lang, preferFlats, true)}
              className={`relative flex h-full flex-1 flex-col items-center justify-end rounded-b-[4px] border-r last:border-r-0 pb-1.5 text-[10px] font-bold transition-colors focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-default ${cls}`}
            >
              {hl?.badge ? (
                <span className="leading-none">{hl.badge}</span>
              ) : showLabels ? (
                <span className="leading-none opacity-80">{label}</span>
              ) : null}
            </button>
          );
        })}

        {blacks.map((k) => {
          const hl = highlights[k.midi];
          const leftPct = (k.whiteIndexAfter / whiteCount) * 100;
          const cls = hl
            ? TONE_BLACK[hl.tone]
            : interactive
              ? "bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-zinc-800 active:bg-zinc-700"
              : "bg-zinc-900 text-zinc-300 border-zinc-700";

          return (
            <button
              key={k.midi}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onKeyPress?.(k.midi)}
              aria-label={formatMidiNote(k.midi, lang, preferFlats, true)}
              style={{ left: `${leftPct}%`, width: `${blackWidthPct}%` }}
              className={`absolute top-0 z-10 flex h-[60%] -translate-x-1/2 flex-col items-center justify-end rounded-b-[4px] border pb-1 text-[9px] font-bold shadow-md transition-colors focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-default ${cls}`}
            >
              {hl?.badge ? <span className="leading-none">{hl.badge}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
