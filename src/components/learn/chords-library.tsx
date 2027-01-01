"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { PianoKeyboard, type KeyHighlight } from "@/components/piano-keyboard";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  buildTriadMidi,
  formatSpelling,
  formatTriadNotes,
  getTriad,
  TRIADS,
  type NoteSpelling,
  type TriadQuality,
} from "@/lib/theory";

const ROOTS: readonly { midi: number; spelling: NoteSpelling }[] = [
  { midi: 60, spelling: { letter: 0, accidental: 0 } }, // Do
  { midi: 62, spelling: { letter: 1, accidental: 0 } }, // Re
  { midi: 64, spelling: { letter: 2, accidental: 0 } }, // Mi
  { midi: 65, spelling: { letter: 3, accidental: 0 } }, // Fa
  { midi: 67, spelling: { letter: 4, accidental: 0 } }, // Sol
  { midi: 69, spelling: { letter: 5, accidental: 0 } }, // La
  { midi: 71, spelling: { letter: 6, accidental: 0 } }, // Si
];

export function ChordsLibrary() {
  const [selectedQuality, setSelectedQuality] = useState<TriadQuality>("major");
  const [rootIdx, setRootIdx] = useState(0);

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
  const def = getTriad(selectedQuality);
  const midis = useMemo(() => buildTriadMidi(root.midi, selectedQuality), [root.midi, selectedQuality]);
  const noteNames = useMemo(() => formatTriadNotes(root.spelling, selectedQuality), [root.spelling, selectedQuality]);

  const highlights = useMemo<Record<number, KeyHighlight>>(
    () => ({
      [midis[0]]: { tone: "root", badge: "1" },
      [midis[1]]: { tone: "selected", badge: "3" },
      [midis[2]]: { tone: "target", badge: "5" },
    }),
    [midis],
  );

  const playChord = (q: TriadQuality, rMidi: number, arpeggio = false) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playChord(buildTriadMidi(rMidi, q), {
      duration: 1.45,
      arpeggioDelay: arpeggio ? 0.17 : 0,
    });
  };

  const compareMajorMinor = () => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playProgression(
      [
        { midis: buildTriadMidi(root.midi, "major"), beats: 2 },
        { midis: buildTriadMidi(root.midi, "minor"), beats: 2 },
      ],
      75,
    );
  };

  const playKey = (midi: number) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playNote(midi, ctxRef.current!.currentTime + 0.01, 0.75);
  };

  return (
    <SuiteShell active="learn-chords">
      <main
        data-theme="learn"
        className="mx-auto flex min-w-0 w-full max-w-5xl flex-1 flex-col gap-4 p-3 pb-10 text-zinc-100 sm:p-5 md:overflow-y-auto md:p-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              aprender · acordes
            </h1>
            <ActivityInfoButton activity="learn-chords" />
          </div>

          <Link href="/acordes" className="btn btn-primary px-4 py-2 text-xs sm:text-sm">
            Practicar acordes <span aria-hidden>→</span>
          </Link>
        </header>

        {/* 4 triad cards */}
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TRIADS.map((t) => {
            const on = selectedQuality === t.id;
            return (
              <li key={t.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setSelectedQuality(t.id);
                    playChord(t.id, root.midi, true);
                  }}
                  className={`flex h-full w-full min-w-0 flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                    on
                      ? "border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-950/40"
                      : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600"
                  }`}
                >
                  <span aria-hidden className="text-2xl">{t.emoji}</span>
                  <span className="text-sm font-extrabold text-white sm:text-base">{t.name.es}</span>
                  <span className="rounded-full bg-zinc-950/80 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                    +{t.thirds[0]} · +{t.thirds[1]} st
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Detail card */}
        <section className="card flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                <span aria-hidden className="mr-1.5">{def.emoji}</span>
                {formatSpelling(root.spelling)} {def.name.es.toLowerCase()}
              </h2>
              <p className="mt-1 text-sm font-semibold text-emerald-300">
                Notas: {noteNames.join(" · ")}
              </p>
              <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
                <b>Sensación:</b> {def.feel} · <b>Gancho:</b> {def.hook}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => playChord(selectedQuality, root.midi, false)}
                className="btn btn-primary px-4 py-2 text-xs sm:text-sm"
              >
                <span aria-hidden>▶</span> En bloque
              </button>
              <button
                type="button"
                onClick={() => playChord(selectedQuality, root.midi, true)}
                className="btn btn-ghost px-4 py-2 text-xs sm:text-sm"
              >
                <span aria-hidden>🎵</span> Arpegiado
              </button>
            </div>
          </div>

          <PianoKeyboard
            startMidi={60}
            endMidi={79}
            highlights={highlights}
            showLabels
            interactive
            onKeyPress={playKey}
            ariaLabel={`Piano mostrando ${formatSpelling(root.spelling)} ${def.name.es}`}
          />

          <div className="flex flex-col gap-2.5 border-t border-zinc-800 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-400">Cambiar raíz:</span>
              {ROOTS.map((r, i) => (
                <button
                  key={r.midi}
                  type="button"
                  aria-pressed={rootIdx === i}
                  onClick={() => {
                    setRootIdx(i);
                    playChord(selectedQuality, r.midi, false);
                  }}
                  className="chip h-7 px-2.5 text-xs"
                >
                  {formatSpelling(r.spelling)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={compareMajorMinor}
              className="btn btn-ghost btn-sm self-start sm:self-auto"
            >
              <span aria-hidden>⇄</span> Comparar Mayor vs menor
            </button>
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
