"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { useHydrated } from "@/components/store-hydrator";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  buildCadence,
  degreeChordName,
  DEGREES,
  formatSpelling,
  voiceLeadDegree,
  type HarmonicDegree,
} from "@/lib/theory";
import {
  DEGREE_UNLOCK_STREAK,
  useDegrees,
  type DegreeLevel,
  type DegreeTarget,
} from "@/store/degree-store";

const LEVELS: readonly { id: DegreeLevel; label: string; hint: string }[] = [
  { id: 1, label: "Nivel 1", hint: "4 acordes · empieza y termina en I" },
  { id: 2, label: "Nivel 2", hint: "4 acordes · empieza en I" },
  { id: 3, label: "Nivel 3", hint: "4 acordes · orden libre" },
  { id: 4, label: "Nivel 4", hint: "6 acordes · negra · negra · blanca (×2)" },
];

const EMOJI: Record<HarmonicDegree, string> = { I: "🏠", IV: "🚶", V: "🧲" };

function beatGlyph(beats: number): string {
  if (beats === 1) return "♩";
  if (beats === 2) return "𝅗𝅥";
  return "𝅝";
}

export function DegreeTrainer() {
  const {
    level,
    unlockedLevel,
    playCadenceFirst,
    showChordNames,
    stats,
    target,
    answer,
    cursor,
    checked,
    justUnlocked,
  } = useDegrees();
  const {
    setLevel,
    setPlayCadenceFirst,
    setShowChordNames,
    newProgression,
    setCursor,
    pick,
    clear,
    check,
    giveUp,
  } = useDegrees.getState();

  const hydrated = useHydrated();
  const [playPhase, setPlayPhase] = useState<"idle" | "cadence" | "sequence">("idle");
  const [activeSlot, setActiveSlot] = useState<number | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const synthRef = useRef<SynthEngine | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(
    () => () => {
      clearTimers();
      synthRef.current?.stopAll();
      void ctxRef.current?.close();
      synthRef.current = null;
      ctxRef.current = null;
      setPlayPhase("idle");
      setActiveSlot(null);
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

  const stop = () => {
    clearTimers();
    synthRef.current?.stopAll();
    setPlayPhase("idle");
    setActiveSlot(null);
  };

  const playCadenceOnly = (tonicMidi: number) => {
    const synth = ensureSynth();
    clearTimers();
    synth.stopAll();
    setPlayPhase("cadence");
    setActiveSlot(null);
    const secs = synth.playProgression(buildCadence(tonicMidi), 120);
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayPhase("idle");
      }, Math.max(300, secs * 1000)),
    );
  };

  const playDegreesSequence = (
    tonicMidi: number,
    degrees: readonly HarmonicDegree[],
    beats: readonly number[],
    withCadence: boolean,
  ) => {
    const synth = ensureSynth();
    clearTimers();
    synth.stopAll();

    const now = ctxRef.current!.currentTime + 0.06;
    let seqStart = now;

    if (withCadence) {
      setPlayPhase("cadence");
      setActiveSlot(null);
      const cad = buildCadence(tonicMidi);
      const cadBpm = 125;
      const cadBeats = cad.reduce((acc, s) => acc + s.beats, 0);
      synth.playProgression(cad, cadBpm, now, 0.92);
      const cadSec = (cadBeats * 60) / cadBpm;
      seqStart = now + cadSec + 0.55;
      timersRef.current.push(
        window.setTimeout(() => setPlayPhase("sequence"), Math.round((seqStart - now) * 1000)),
      );
    } else {
      setPlayPhase("sequence");
    }

    const bpm = degrees.length === 6 ? 78 : 115;
    const steps = degrees.map((deg, i) => ({
      midis: voiceLeadDegree(tonicMidi, deg).all,
      beats: beats[i] ?? 4,
    }));
    const seqSecs = synth.playProgression(steps, bpm, seqStart, 0.94);

    // Schedule visual slot highlights synchronized with the progression
    const beatSec = 60 / bpm;
    let offset = seqStart - now;
    for (let i = 0; i < steps.length; i++) {
      const delayMs = Math.max(0, Math.round(offset * 1000));
      timersRef.current.push(window.setTimeout(() => setActiveSlot(i), delayMs));
      offset += steps[i].beats * beatSec;
    }

    const totalMs = Math.round((seqStart - now + seqSecs) * 1000);
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayPhase("idle");
        setActiveSlot(null);
      }, Math.max(400, totalMs)),
    );
  };

  const playTarget = (t: DegreeTarget, withCadence = playCadenceFirst) => {
    playDegreesSequence(t.tonicMidi, t.degrees, t.beats, withCadence);
  };

  const startNew = () => {
    const next = newProgression();
    playTarget(next, playCadenceFirst);
  };

  const handleGiveUp = () => {
    const next = giveUp();
    if (next) playTarget(next, playCadenceFirst);
  };

  const playing = playPhase !== "idle";
  const filled = target !== null && answer.length === target.degrees.length && answer.every((a) => a !== null);
  const canPick = target !== null && !checked;
  const results = checked && target ? target.degrees.map((d, i) => answer[i] === d) : null;
  const allRight = results?.every(Boolean) ?? false;

  return (
    <SuiteShell active="degrees">
      <main
        data-theme="degrees"
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-3 p-2.5 pb-8 text-zinc-100 sm:gap-3.5 sm:p-4 md:overflow-y-auto"
      >
        {/* Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              grados I · IV · V
            </h1>
            <ActivityInfoButton activity="degrees" />
          </div>

          <div
            className={`flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-xs transition-opacity sm:px-3 sm:text-sm ${
              hydrated ? "" : "opacity-40"
            }`}
            aria-label={`Aciertos: ${stats.correct}/${stats.total}. Racha: ${stats.streak}`}
          >
            <span className="hidden text-[11px] text-zinc-400 sm:inline sm:text-xs">Aciertos</span>
            <b className="tabular-nums text-zinc-100">
              {stats.correct}/{stats.total}
            </b>
            <span className="text-zinc-600">·</span>
            <span className="text-[11px] text-zinc-400 sm:text-xs">Racha</span>
            <b className="tabular-nums text-amber-300">{stats.streak}</b>
          </div>
        </header>

        {/* Playback & settings */}
        <section className="card flex shrink-0 flex-col gap-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (playing ? stop() : target ? playTarget(target, playCadenceFirst) : startNew())}
              className={`btn h-11 flex-1 gap-2 text-sm font-extrabold sm:h-12 sm:flex-none sm:min-w-48 sm:px-7 sm:text-base ${
                playing ? "btn-danger" : "btn-primary"
              }`}
            >
              <span aria-hidden>{playing ? "■" : target ? "↻" : "▶"}</span>
              {playing
                ? playPhase === "cadence"
                  ? "Cadencia…"
                  : "Detener"
                : target
                  ? "Repetir"
                  : "Escuchar secuencia"}
            </button>

            <button
              type="button"
              disabled={!target || playing}
              onClick={() => target && playCadenceOnly(target.tonicMidi)}
              className="btn btn-ghost h-11 px-3.5 text-xs sm:h-12 sm:px-4 sm:text-sm"
              title="Escuchá I – IV – V – I para fijar la tonalidad"
            >
              <span aria-hidden>🎹</span> Cadencia
            </button>

            {target && (
              <span className="rounded-full border border-zinc-700/80 bg-zinc-950/70 px-3 py-1 text-xs font-semibold text-zinc-200">
                Tonalidad: <b className="text-emerald-300">{formatSpelling(target.tonicSpelling)} mayor</b>
              </span>
            )}

            <Link
              href="/aprender/grados"
              className="ml-auto rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-400/20"
            >
              Repasar →
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-zinc-800/80 pt-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="radiogroup"
                aria-label="Nivel de grados"
                className="inline-flex flex-wrap rounded-full border border-zinc-800 bg-zinc-950/70 p-0.5 text-xs font-semibold"
              >
                {LEVELS.map((lv) => {
                  const locked = lv.id > unlockedLevel;
                  const on = level === lv.id;
                  return (
                    <button
                      key={lv.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={locked}
                      onClick={() => {
                        stop();
                        setLevel(lv.id);
                      }}
                      title={
                        locked
                          ? `Alcanzá ${DEGREE_UNLOCK_STREAK} seguidas en Nivel ${unlockedLevel} para desbloquear (${lv.hint})`
                          : lv.hint
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-45 sm:px-3 ${
                        on ? "bg-emerald-400 text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"
                      }`}
                    >
                      {locked && <span aria-hidden className="text-[10px]">🔒</span>}
                      {lv.label}
                    </button>
                  );
                })}
              </div>
              {unlockedLevel < 4 && (
                <span className="text-[11px] text-zinc-400">
                  {Math.min(stats.streak, DEGREE_UNLOCK_STREAK)}/{DEGREE_UNLOCK_STREAK} seguidas para Nivel {unlockedLevel + 1}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={playCadenceFirst}
                onClick={() => setPlayCadenceFirst(!playCadenceFirst)}
                className="chip h-8 gap-1.5 px-2.5 text-xs"
              >
                <span aria-hidden className="text-[11px]">{playCadenceFirst ? "✓" : "○"}</span>
                <span>Cadencia previa</span>
              </button>
              <button
                type="button"
                aria-pressed={showChordNames}
                onClick={() => setShowChordNames(!showChordNames)}
                className="chip h-8 gap-1.5 px-2.5 text-xs"
              >
                <span aria-hidden className="text-[11px]">{showChordNames ? "✓" : "○"}</span>
                <span>Cifrado</span>
              </button>
            </div>
          </div>
        </section>

        {/* Sequence slots */}
        <section
          className={`card flex flex-col gap-3 p-3.5 transition-opacity sm:p-4 ${target ? "" : "pointer-events-none opacity-45"}`}
          aria-labelledby="seq-title"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="seq-title" className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Tu secuencia {level === 4 ? "(2 compases · negra · negra · blanca)" : "(4 compases)"}
            </h2>
            <p className="text-xs text-zinc-400">
              {playPhase === "cadence"
                ? "Escuchá la cadencia I – IV – V – I para ubicar la tonalidad…"
                : playPhase === "sequence"
                  ? "Ahora suena la secuencia…"
                  : !target
                    ? "Apretá «Escuchar secuencia» para empezar."
                    : checked
                      ? allRight
                        ? "¡Clavado!"
                        : `${results!.filter(Boolean).length} de ${target.degrees.length} grados bien.`
                      : filled
                        ? "Todo completo. ¿Comprobamos?"
                        : "Elegí I, IV o V para cada casillero."}
            </p>
          </div>

          <div className={`grid gap-2 sm:gap-3 ${answer.length === 6 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-4"}`}>
            {answer.map((deg, i) => {
              const res = results?.[i];
              const isCursor = canPick && i === cursor;
              const isSounding = activeSlot === i;
              const beats = target?.beats[i] ?? (answer.length === 6 ? (i % 3 === 2 ? 2 : 1) : 4);
              const chordName = deg && target && showChordNames ? degreeChordName(target.tonicSpelling, deg) : null;

              const ring =
                res === true
                  ? "border-green-400 bg-green-500/15"
                  : res === false
                    ? "border-red-400 bg-red-500/15"
                    : isSounding
                      ? "border-amber-300 bg-amber-400/15 ring-2 ring-amber-300/60"
                      : isCursor
                        ? "border-emerald-400 bg-emerald-400/10 ring-2 ring-emerald-400/50"
                        : deg
                          ? "border-zinc-600 bg-zinc-900"
                          : "border-dashed border-zinc-700 bg-zinc-950/60";

              return (
                <div key={i} className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={!target || checked}
                    onClick={() => canPick && setCursor(i)}
                    aria-label={`Acorde ${i + 1}: ${deg ?? "vacío"}`}
                    className={`flex h-20 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-default sm:h-24 ${ring}`}
                  >
                    <span className="text-[10px] font-semibold text-zinc-400">
                      #{i + 1} · {beatGlyph(beats)}
                    </span>
                    {deg ? (
                      <>
                        <span className="text-lg font-extrabold leading-none text-white sm:text-xl">
                          {deg} <span aria-hidden className="text-sm">{EMOJI[deg]}</span>
                        </span>
                        {chordName && (
                          <span className="text-[11px] font-semibold text-emerald-300">{chordName}</span>
                        )}
                      </>
                    ) : (
                      <span className="text-xl font-bold text-zinc-600">?</span>
                    )}
                  </button>
                  {res === false && target && (
                    <span className="text-center text-[11px] font-bold text-green-300">
                      Era: {target.degrees[i]}
                      {showChordNames ? ` (${degreeChordName(target.tonicSpelling, target.degrees[i])})` : ""}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Result banner OR action bar */}
          {checked && target ? (
            <div className="flex flex-col items-center gap-3 border-t border-zinc-800 pt-3">
              {justUnlocked && (
                <div className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-amber-400/15 px-4 py-2 text-center text-xs font-bold text-amber-200 sm:text-sm">
                  🎉 ¡Desbloqueaste el Nivel {justUnlocked}!
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                {!allRight && (
                  <>
                    <button
                      type="button"
                      disabled={playing}
                      onClick={() =>
                        playDegreesSequence(
                          target.tonicMidi,
                          answer.filter((a): a is HarmonicDegree => a !== null),
                          target.beats,
                          false,
                        )
                      }
                      className="btn btn-ghost px-3.5 py-2 text-xs sm:text-sm"
                    >
                      ↻ Tu secuencia
                    </button>
                    <button
                      type="button"
                      disabled={playing}
                      onClick={() => playTarget(target, false)}
                      className="btn btn-ghost px-3.5 py-2 text-xs sm:text-sm"
                    >
                      ↻ Correcta
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={playing}
                  onClick={startNew}
                  className="btn btn-primary px-6 py-2.5 text-sm sm:text-base"
                >
                  <span aria-hidden>▶</span> Otra secuencia
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3">
              <button type="button" onClick={check} disabled={!filled} className="btn btn-accent btn-sm">
                Comprobar
              </button>
              <button
                type="button"
                onClick={clear}
                disabled={!answer.some(Boolean)}
                className="btn btn-ghost btn-sm"
              >
                Borrar
              </button>
              <button
                type="button"
                onClick={handleGiveUp}
                disabled={!target || playing}
                title="Salta a otra secuencia, pero cuenta como error y corta la racha"
                className="btn btn-ghost btn-sm ml-auto text-zinc-400"
              >
                Me rindo
              </button>
            </div>
          )}
        </section>

        {/* Palette: I · IV · V */}
        <section
          className={`card p-3 transition-opacity sm:p-4 ${target && !checked ? "" : "opacity-45"}`}
          aria-label="Paleta de grados armónicos"
        >
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {DEGREES.map((d) => {
              const chordName = target && showChordNames ? degreeChordName(target.tonicSpelling, d.id) : null;
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={!canPick}
                  onClick={() => pick(d.id)}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-zinc-700 bg-zinc-900/90 p-3 text-center text-white shadow-[0_4px_0_0_#18181b] transition hover:border-emerald-400 hover:bg-emerald-400/10 active:translate-y-0.5 active:shadow-[0_1px_0_0_#18181b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed sm:p-4"
                >
                  <span aria-hidden className="text-xl sm:text-2xl">{d.emoji}</span>
                  <span className="text-lg font-extrabold leading-none sm:text-2xl">
                    {d.roman}
                    {chordName && <span className="ml-1.5 text-sm font-bold text-emerald-300">({chordName})</span>}
                  </span>
                  <span className="text-[10.5px] text-zinc-400 sm:text-xs">{d.role}</span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </SuiteShell>
  );
}
