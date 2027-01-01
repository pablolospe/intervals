"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { getMascotLabel, Mascot } from "@/components/mascot";
import { PianoKeyboard, type KeyHighlight } from "@/components/piano-keyboard";
import { SuiteShell } from "@/components/suite-shell";
import {
  BASE_INTERVALS,
  directedId,
  getInterval,
  intervalNotes,
  motifNotes,
  signedSemitones,
  type Direction,
} from "@/lib/audio/intervals-catalog";
import { SynthEngine } from "@/lib/audio/synth-engine";
import { formatMidiNote } from "@/lib/theory";
import { useTrainer } from "@/store/trainer-store";

const REF_ROOT_ASC = 60; // C4 -> up to C5 (72)
const REF_ROOT_DESC = 72; // C5 -> down to C4 (60)

export function IntervalsLibrary() {
  const [direction, setDirection] = useState<Direction>("asc");
  const [selectedBase, setSelectedBase] = useState<string>("P5");
  const [activeSongIdx, setActiveSongIdx] = useState<number | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const synthRef = useRef<SynthEngine | null>(null);
  const detailRef = useRef<HTMLElement | null>(null);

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

  const selectedId = directedId(selectedBase, direction);
  const selected = useMemo(() => getInterval(selectedId), [selectedId]);
  const rootMidi = direction === "asc" ? REF_ROOT_ASC : REF_ROOT_DESC;
  const targetMidi = rootMidi + signedSemitones(selected);
  const mascotLabel = getMascotLabel(selected.id);

  const highlights = useMemo<Record<number, KeyHighlight>>(
    () => ({
      [rootMidi]: { tone: "root", badge: "1" },
      [targetMidi]: { tone: "target", badge: "2" },
    }),
    [rootMidi, targetMidi],
  );

  const playInterval = (id = selectedId) => {
    const def = getInterval(id);
    const root = def.direction === "asc" ? REF_ROOT_ASC : REF_ROOT_DESC;
    const synth = ensureSynth();
    synth.stopAll();
    setActiveSongIdx(null);
    synth.playSequence(intervalNotes(def, root, 1.3), 100);
  };

  const playSong = (songIdx: number) => {
    const song = selected.songs[songIdx] ?? selected.song;
    const synth = ensureSynth();
    synth.stopAll();
    setActiveSongIdx(songIdx);
    synth.playSequence(motifNotes(selected, rootMidi, songIdx), song.bpm ?? 112);
  };

  const playKey = (midi: number) => {
    const synth = ensureSynth();
    synth.stopAll();
    setActiveSongIdx(null);
    synth.playNote(midi, ctxRef.current!.currentTime + 0.01, 0.75);
  };

  const selectCard = (baseId: string) => {
    const nextId = directedId(baseId, direction);
    setSelectedBase(baseId);
    setActiveSongIdx(null);
    playInterval(nextId);
  };

  const switchDirection = (next: Direction) => {
    if (next === direction) return;
    synthRef.current?.stopAll();
    setDirection(next);
    setActiveSongIdx(null);
  };

  const openInSingTrainer = () => {
    const store = useTrainer.getState();
    store.setSelection(selectedBase);
    store.setDirection(direction);
  };

  return (
    <SuiteShell active="learn-intervals">
      <main
        data-theme="learn"
        className="mx-auto flex min-w-0 w-full max-w-5xl flex-1 flex-col gap-4 p-3 pb-10 text-zinc-100 sm:p-5 md:overflow-y-auto md:p-6"
      >
        {/* Header + direction toggle */}
        <header className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              aprender · intervalos
            </h1>
            <ActivityInfoButton activity="learn-intervals" />
          </div>

          <div
            role="radiogroup"
            aria-label="Dirección del intervalo"
            className="grid w-full grid-cols-2 rounded-full border border-zinc-800 bg-zinc-950/80 p-0.5 text-xs font-semibold sm:inline-flex sm:w-auto"
          >
            {(
              [
                ["asc", "Ascendente ↑"],
                ["desc", "Descendente ↓"],
              ] as const
            ).map(([dir, label]) => {
              const on = direction === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => switchDirection(dir)}
                  className={`rounded-full px-3.5 py-1.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                    on ? "bg-emerald-400 text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Selected interval detail card */}
        <section
          ref={detailRef}
          aria-label="Detalle del intervalo seleccionado"
          className="card flex flex-col gap-4 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-emerald-400/80 bg-zinc-900 shadow-lg sm:h-24 sm:w-24">
                <Mascot intervalId={selected.id} revealed mood="happy" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                    {selected.name.es}
                  </h2>
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    {direction === "asc" ? "Ascendente ↑" : "Descendente ↓"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-zinc-400 sm:text-sm">
                  {selected.semitones} {selected.semitones === 1 ? "semitono" : "semitonos"} ·{" "}
                  <span className="text-sky-300">{formatMidiNote(rootMidi, "es", false, true)}</span> →{" "}
                  <span className="text-violet-300">{formatMidiNote(targetMidi, "es", false, true)}</span>
                </p>
                {mascotLabel && (
                  <p className="mt-0.5 truncate text-xs text-zinc-300 sm:text-sm">{mascotLabel}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex sm:items-center">
              <button
                type="button"
                onClick={() => playInterval()}
                className="btn btn-primary px-3 py-2.5 text-xs sm:px-5 sm:text-sm"
              >
                <span aria-hidden>▶</span> Escuchar
              </button>
              <Link
                href="/intervalos/cantar"
                onClick={openInSingTrainer}
                className="btn btn-ghost px-3 py-2.5 text-xs sm:px-4 sm:text-sm"
              >
                Practicar <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <PianoKeyboard
            startMidi={60}
            endMidi={72}
            highlights={highlights}
            showLabels
            interactive
            onKeyPress={playKey}
            ariaLabel={`Piano mostrando ${selected.name.es}`}
          />

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Canciones de referencia (tocá para escuchar)
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.songs.map((song, idx) => {
                const active = activeSongIdx === idx;
                return (
                  <button
                    key={song.title}
                    type="button"
                    onClick={() => playSong(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:text-sm ${
                      active
                        ? "border-emerald-400 bg-emerald-400/20 text-emerald-100"
                        : "border-zinc-700 bg-zinc-800/70 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800"
                    }`}
                  >
                    <span aria-hidden className="text-[11px] text-emerald-300">♫</span>
                    <span>{song.title}</span>
                    {song.artist && <span className="text-zinc-400">· {song.artist}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Grid of all 12 intervals */}
        <section aria-label="Todos los intervalos" className="flex flex-col gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Los 12 intervalos ({direction === "asc" ? "ascendentes" : "descendentes"})
          </h2>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {BASE_INTERVALS.map((base) => {
              const id = directedId(base.id, direction);
              const def = getInterval(id);
              const isSelected = selectedBase === base.id;
              return (
                <li key={id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => selectCard(base.id)}
                    aria-pressed={isSelected}
                    className={`flex h-full w-full min-w-0 flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-950/40"
                        : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-900"
                    }`}
                  >
                    <div
                      className={`h-16 w-16 overflow-hidden rounded-full border-2 bg-zinc-950 ${
                        isSelected ? "border-emerald-400" : "border-zinc-700"
                      }`}
                    >
                      <Mascot intervalId={id} revealed mood="happy" />
                    </div>
                    <div className="min-w-0 w-full">
                      <p className="truncate text-sm font-extrabold text-white">{def.name.es}</p>
                      <p className="text-[11px] font-semibold text-zinc-400">
                        {def.semitones} {def.semitones === 1 ? "semitono" : "semitonos"}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-emerald-300/90">
                        ♫ {def.song.title}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </SuiteShell>
  );
}
