"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  buildCadence,
  degreeChordName,
  DEGREES,
  formatSpelling,
  voiceLeadDegree,
  type HarmonicDegree,
  type NoteSpelling,
} from "@/lib/theory";

const KEYS: readonly { midi: number; spelling: NoteSpelling }[] = [
  { midi: 60, spelling: { letter: 0, accidental: 0 } }, // Do
  { midi: 67, spelling: { letter: 4, accidental: 0 } }, // Sol
  { midi: 65, spelling: { letter: 3, accidental: 0 } }, // Fa
  { midi: 62, spelling: { letter: 1, accidental: 0 } }, // Re
];

const EXAMPLES: readonly { title: string; degrees: HarmonicDegree[]; beats: number[]; bpm: number }[] = [
  { title: "Cadencia clásica (I · IV · V · I)", degrees: ["I", "IV", "V", "I"], beats: [2, 2, 2, 3], bpm: 100 },
  { title: "La Bamba / Twist & Shout (I · IV · V)", degrees: ["I", "IV", "V", "IV"], beats: [2, 2, 2, 2], bpm: 115 },
  { title: "2 compases (negra · negra · blanca ×2)", degrees: ["I", "IV", "V", "I", "V", "I"], beats: [1, 1, 2, 1, 1, 2], bpm: 84 },
];

export function DegreesLibrary() {
  const [keyIdx, setKeyIdx] = useState(0);
  const [activeDeg, setActiveDeg] = useState<HarmonicDegree>("I");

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

  const key = KEYS[keyIdx];

  const playDegree = (deg: HarmonicDegree, tonicMidi = key.midi) => {
    const synth = ensureSynth();
    synth.stopAll();
    setActiveDeg(deg);
    synth.playChord(voiceLeadDegree(tonicMidi, deg).all, { duration: 1.5 });
  };

  const playCadence = (tonicMidi = key.midi) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playProgression(buildCadence(tonicMidi), 120);
  };

  const playExample = (ex: (typeof EXAMPLES)[number]) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playProgression(
      ex.degrees.map((deg, i) => ({ midis: voiceLeadDegree(key.midi, deg).all, beats: ex.beats[i] })),
      ex.bpm,
    );
  };

  return (
    <SuiteShell active="learn-degrees">
      <main
        data-theme="learn"
        className="mx-auto flex min-w-0 w-full max-w-5xl flex-1 flex-col gap-4 p-3 pb-10 text-zinc-100 sm:p-5 md:overflow-y-auto md:p-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              aprender · grados I · IV · V
            </h1>
            <ActivityInfoButton activity="learn-degrees" />
          </div>

          <Link href="/grados" className="btn btn-primary px-4 py-2 text-xs sm:text-sm">
            Practicar grados <span aria-hidden>→</span>
          </Link>
        </header>

        {/* Key selector + cadence */}
        <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-zinc-400">Tonalidad:</span>
            {KEYS.map((k, i) => (
              <button
                key={k.midi}
                type="button"
                aria-pressed={keyIdx === i}
                onClick={() => {
                  setKeyIdx(i);
                  playCadence(k.midi);
                }}
                className="chip h-8 px-3 text-xs font-bold"
              >
                {formatSpelling(k.spelling)} mayor
              </button>
            ))}
          </div>

          <button type="button" onClick={() => playCadence()} className="btn btn-primary btn-sm">
            <span aria-hidden>▶</span> Escuchar cadencia I–IV–V–I
          </button>
        </section>

        {/* 3 functional degree cards */}
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DEGREES.map((d) => {
            const on = activeDeg === d.id;
            const chordName = degreeChordName(key.spelling, d.id);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => playDegree(d.id)}
                  className={`flex h-full w-full flex-col items-center gap-2 rounded-3xl border-2 p-5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                    on
                      ? "border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-950/40"
                      : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600"
                  }`}
                >
                  <span aria-hidden className="text-3xl">{d.emoji}</span>
                  <h2 className="text-2xl font-extrabold text-white">
                    {d.roman} · <span className="text-emerald-300">{chordName}</span>
                  </h2>
                  <p className="text-xs font-semibold text-zinc-300 sm:text-sm">{d.role}</p>
                  <span className="mt-1 rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-bold text-zinc-200">
                    ▶ Tocar grado {d.roman}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Example progressions */}
        <section className="card flex flex-col gap-3 p-4 sm:p-5">
          <div>
            <h2 className="text-base font-extrabold text-white sm:text-lg">
              Progresiones de ejemplo en {formatSpelling(key.spelling)} mayor
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">
              Escuchá cómo el V genera tensión y el I la resuelve.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.title}
                type="button"
                onClick={() => playExample(ex)}
                className="flex flex-col items-start gap-1 rounded-2xl border border-zinc-700 bg-zinc-950/70 p-3.5 text-left transition hover:border-emerald-400 hover:bg-emerald-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span className="text-xs font-bold text-emerald-300">▶ Escuchar</span>
                <span className="text-sm font-bold text-white">{ex.title}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
