"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { PianoKeyboard, type KeyHighlight } from "@/components/piano-keyboard";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  buildScale,
  formatSpelling,
  mod12,
  SCALES,
  type NoteSpelling,
  type ScaleType,
} from "@/lib/theory";

const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);

const ROOTS: readonly { midi: number; spelling: NoteSpelling }[] = [
  { midi: 60, spelling: { letter: 0, accidental: 0 } }, // Do
  { midi: 62, spelling: { letter: 1, accidental: 0 } }, // Re
  { midi: 64, spelling: { letter: 2, accidental: 0 } }, // Mi
  { midi: 65, spelling: { letter: 3, accidental: 0 } }, // Fa
  { midi: 67, spelling: { letter: 4, accidental: 0 } }, // Sol
  { midi: 69, spelling: { letter: 5, accidental: 0 } }, // La
  { midi: 58, spelling: { letter: 6, accidental: -1 } }, // Sib
];

export function ScalesLibrary() {
  const [scaleType, setScaleType] = useState<ScaleType>("major");
  const [rootIdx, setRootIdx] = useState(1); // Re mayor por defecto (ejemplo del plan!)

  const ctxRef = useRef<AudioContext | null>(null);
  const synthRef = useRef<SynthEngine | null>(null);

  useEffect(
    () => () => {
      synthRef.current?.stopAll();
      void ctxRef.current?.close();
      synthRef.current = null;
      ctxRef.current = null;
    },
    [],
  );

  const ensureSynth = () => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
      synthRef.current = new SynthEngine(ctxRef.current);
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }
    return synthRef.current!;
  };

  const root = ROOTS[rootIdx];
  const built = useMemo(() => buildScale(root.spelling, root.midi, scaleType, "es"), [root, scaleType]);
  const preferFlats = useMemo(() => built.notes.some((n) => n.spelling.accidental < 0), [built]);

  const windowRange = useMemo(() => {
    let startMidi = root.midi;
    while (!WHITE_PCS.has(mod12(startMidi))) startMidi--;
    let endMidi = root.midi + 12;
    while (!WHITE_PCS.has(mod12(endMidi))) endMidi++;
    return { startMidi, endMidi };
  }, [root.midi]);

  const highlights = useMemo<Record<number, KeyHighlight>>(() => {
    const map: Record<number, KeyHighlight> = {};
    built.notes.forEach((n, i) => {
      map[n.midi] = { tone: i === 0 || i === 7 ? "root" : "selected", badge: String(i + 1) };
    });
    return map;
  }, [built]);

  const playScale = (r = root, type = scaleType) => {
    const s = buildScale(r.spelling, r.midi, type, "es");
    const synth = ensureSynth();
    synth.stopAll();
    synth.playSequence(
      s.notes.map((n, i) => ({ midi: n.midi, beats: i === s.notes.length - 1 ? 1.5 : 0.65 })),
      145,
    );
  };

  const playKey = (midi: number) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playNote(midi, ctxRef.current!.currentTime + 0.01, 0.7);
  };

  return (
    <SuiteShell active="learn-scales">
      <main
        data-theme="learn"
        className="mx-auto flex min-w-0 w-full max-w-5xl flex-1 flex-col gap-4 p-3 pb-10 text-zinc-100 sm:p-5 md:overflow-y-auto md:p-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              aprender · escalas
            </h1>
            <ActivityInfoButton activity="learn-scales" />
          </div>

          <Link href="/escalas" className="btn btn-primary px-4 py-2 text-xs sm:text-sm">
            Practicar escalas <span aria-hidden>→</span>
          </Link>
        </header>

        {/* Scale type cards */}
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SCALES.map((s) => {
            const on = scaleType === s.id;
            return (
              <li key={s.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setScaleType(s.id);
                    playScale(root, s.id);
                  }}
                  className={`flex h-full w-full min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                    on
                      ? "border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-950/40"
                      : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600"
                  }`}
                >
                  <span className="text-sm font-extrabold text-white sm:text-base">{s.name.es}</span>
                  <span className="text-[11px] font-bold tracking-wide text-emerald-300">
                    {s.stepLabels.join(" · ")}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Interactive detail card */}
        <section className="card flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                {formatSpelling(root.spelling)} {built.def.name.es.toLowerCase()}
              </h2>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                Cada letra musical aparece una sola vez: T = tono (2 semitonos), S = semitono (1 semitono).
              </p>
            </div>

            <button
              type="button"
              onClick={() => playScale()}
              className="btn btn-primary self-start px-5 py-2.5 text-sm sm:self-auto"
            >
              <span aria-hidden>▶</span> Escuchar escala
            </button>
          </div>

          {/* Visual step chain */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3">
            {built.notes.map((n, i) => (
              <div key={i} className="inline-flex items-center gap-1.5">
                <span
                  className={`rounded-lg px-2 py-1 text-xs font-extrabold sm:text-sm ${
                    i === 0 || i === 7
                      ? "bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/40"
                      : "bg-zinc-800 text-white"
                  }`}
                >
                  {n.name}
                </span>
                {i < built.def.stepLabels.length && (
                  <span className="text-[11px] font-bold text-emerald-300">
                    —{built.def.stepLabels[i]}→
                  </span>
                )}
              </div>
            ))}
          </div>

          <PianoKeyboard
            startMidi={windowRange.startMidi}
            endMidi={windowRange.endMidi}
            highlights={highlights}
            showLabels
            preferFlats={preferFlats}
            interactive
            onKeyPress={playKey}
            ariaLabel={`Piano mostrando ${formatSpelling(root.spelling)} ${built.def.name.es}`}
            className="h-32 sm:h-36"
          />

          <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800 pt-3">
            <span className="text-xs font-semibold text-zinc-400">Cambiar tónica:</span>
            {ROOTS.map((r, i) => (
              <button
                key={r.midi}
                type="button"
                aria-pressed={rootIdx === i}
                onClick={() => {
                  setRootIdx(i);
                  playScale(r, scaleType);
                }}
                className="chip h-7 px-2.5 text-xs"
              >
                {formatSpelling(r.spelling)}
              </button>
            ))}
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
