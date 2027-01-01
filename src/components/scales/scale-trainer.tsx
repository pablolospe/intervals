"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { PianoKeyboard, type KeyHighlight } from "@/components/piano-keyboard";
import { useHydrated } from "@/components/store-hydrator";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  diagnoseScaleAttempt,
  formatMidiNote,
  formatSpelling,
  mod12,
} from "@/lib/theory";
import {
  builtFromTarget,
  SCALE_UNLOCK_STREAK,
  useScales,
  type ScaleLevel,
} from "@/store/scale-store";

const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);

function pianoWindowForTonic(tonicMidi: number): { startMidi: number; endMidi: number } {
  let startMidi = tonicMidi;
  while (!WHITE_PCS.has(mod12(startMidi))) startMidi--;
  let endMidi = tonicMidi + 12;
  while (!WHITE_PCS.has(mod12(endMidi))) endMidi++;
  return { startMidi, endMidi };
}

const LEVELS: readonly { id: ScaleLevel; label: string; hint: string }[] = [
  { id: 1, label: "Nivel 1", hint: "Do · Sol · Fa mayor" },
  { id: 2, label: "Nivel 2", hint: "+ Re · La · Si♭ · Mi♭ mayor" },
  { id: 3, label: "Nivel 3", hint: "Todas las mayores" },
  { id: 4, label: "Nivel 4", hint: "Menores (nat · arm · mel)" },
];

export function ScaleTrainer() {
  const { level, unlockedLevel, showPattern, showLabels, stats, target, attempt, checked, justUnlocked } = useScales();
  const { setLevel, setShowPattern, setShowLabels, newScale, pushNote, popNote, clearAttempt, check, giveUp } =
    useScales.getState();
  const hydrated = useHydrated();
  const [showingSolution, setShowingSolution] = useState(false);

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

  const playNote = (midi: number) => {
    const synth = ensureSynth();
    synth.playNote(midi, ctxRef.current!.currentTime + 0.01, 0.55);
  };

  const playScaleMidis = (midis: readonly number[]) => {
    const synth = ensureSynth();
    synth.stopAll();
    synth.playSequence(
      midis.map((midi, i) => ({ midi, beats: i === midis.length - 1 ? 1.5 : 0.65 })),
      145,
    );
  };

  const built = useMemo(() => (target ? builtFromTarget(target) : null), [target]);
  const preferFlats = useMemo(
    () => (built ? built.notes.some((n) => n.spelling.accidental < 0) : false),
    [built],
  );
  const diag = useMemo(
    () => (built && checked ? diagnoseScaleAttempt(built, attempt) : null),
    [built, checked, attempt],
  );

  const windowRange = useMemo(
    () => (target ? pianoWindowForTonic(target.tonicMidi) : { startMidi: 60, endMidi: 72 }),
    [target],
  );

  const highlights = useMemo<Record<number, KeyHighlight>>(() => {
    if (!target || !built) return {};
    const map: Record<number, KeyHighlight> = {};

    if (checked && showingSolution) {
      built.notes.forEach((n, i) => {
        map[n.midi] = { tone: i === 0 ? "root" : "correct", badge: String(i + 1) };
      });
      return map;
    }

    if (checked && diag) {
      attempt.forEach((midi, i) => {
        map[midi] = {
          tone: i === 0 ? "root" : diag.noteCorrect[i] ? "correct" : "wrong",
          badge: String(i + 1),
        };
      });
      return map;
    }

    attempt.forEach((midi, i) => {
      map[midi] = { tone: i === 0 ? "root" : "selected", badge: String(i + 1) };
    });
    return map;
  }, [target, built, attempt, checked, diag, showingSolution]);

  const handleStart = () => {
    setShowingSolution(false);
    const next = newScale();
    playNote(next.tonicMidi);
  };

  const handleKeyPress = (midi: number) => {
    playNote(midi);
    if (!checked && target) {
      pushNote(midi);
    }
  };

  const handleCheck = () => {
    const ok = check();
    if (ok && built) {
      playScaleMidis(built.notes.map((n) => n.midi));
    }
  };

  const handleGiveUp = () => {
    setShowingSolution(false);
    const next = giveUp();
    if (next) playNote(next.tonicMidi);
  };

  const firstBrokenStep = diag?.steps.find((s) => !s.ok) ?? null;

  return (
    <SuiteShell active="scales">
      <main
        data-theme="scales"
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-3 p-2.5 pb-8 text-zinc-100 sm:gap-3.5 sm:p-4 md:overflow-y-auto"
      >
        {/* Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              escalas<span className="hidden sm:inline"> en el piano</span>
            </h1>
            <ActivityInfoButton activity="scales" />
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

        {/* Controls: levels + helper toggles */}
        <section className="card flex shrink-0 flex-col gap-2.5 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="radiogroup"
                aria-label="Nivel de escalas"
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
                        setShowingSolution(false);
                        setLevel(lv.id);
                      }}
                      title={
                        locked
                          ? `Alcanzá ${SCALE_UNLOCK_STREAK} escalas seguidas en Nivel ${unlockedLevel} para desbloquear (${lv.hint})`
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
                  {Math.min(stats.streak, SCALE_UNLOCK_STREAK)}/{SCALE_UNLOCK_STREAK} seguidas para Nivel {unlockedLevel + 1}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showPattern}
                onClick={() => setShowPattern(!showPattern)}
                className="chip h-8 gap-1.5 px-2.5 text-xs"
              >
                <span aria-hidden className="text-[11px]">{showPattern ? "✓" : "○"}</span>
                <span>Patrón T/S</span>
              </button>
              <button
                type="button"
                aria-pressed={showLabels}
                onClick={() => setShowLabels(!showLabels)}
                className="chip h-8 gap-1.5 px-2.5 text-xs"
              >
                <span aria-hidden className="text-[11px]">{showLabels ? "✓" : "○"}</span>
                <span>Nombres</span>
              </button>
              <Link
                href="/aprender/escalas"
                className="rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-400/20"
              >
                Repasar →
              </Link>
            </div>
          </div>
        </section>

        {/* Main workspace */}
        <section className="card flex flex-col gap-4 p-3.5 sm:p-5">
          {!target || !built ? (
            <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-zinc-300 sm:text-base">
                Te nombramos una escala y vos marcás sus notas <b>en orden</b> en el piano.
              </p>
              <button type="button" onClick={handleStart} className="btn btn-primary px-6 py-3 text-base">
                <span aria-hidden>▶</span> Empezar escala
              </button>
            </div>
          ) : (
            <>
              {/* Scale prompt + optional T/S pattern */}
              <div className="flex flex-col items-center gap-1.5 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Armá la escala de
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {formatSpelling(target.tonicSpelling)} {built.def.name.es.toLowerCase()}
                </h2>
                {showPattern && (
                  <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                    {built.def.stepLabels.map((step, i) => {
                      const stepStatus = diag ? (diag.steps[i].ok ? "ok" : "bad") : null;
                      return (
                        <span
                          key={i}
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            stepStatus === "ok"
                              ? "bg-green-500/20 text-green-300 ring-1 ring-green-400/40"
                              : stepStatus === "bad"
                                ? "bg-red-500/20 text-red-300 ring-1 ring-red-400/40"
                                : "bg-zinc-800 text-emerald-300"
                          }`}
                        >
                          {step}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Interactive Piano */}
              <PianoKeyboard
                startMidi={windowRange.startMidi}
                endMidi={windowRange.endMidi}
                highlights={highlights}
                showLabels={showLabels}
                preferFlats={preferFlats}
                interactive={!checked}
                onKeyPress={handleKeyPress}
                ariaLabel={`Piano para armar ${formatSpelling(target.tonicSpelling)} ${built.def.name.es}`}
                className="h-32 sm:h-36"
              />

              {/* 8 note slots */}
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 sm:gap-2">
                {built.notes.map((expectedNote, i) => {
                  const playedMidi = attempt[i];
                  const isExpected = playedMidi === expectedNote.midi;
                  const label =
                    playedMidi !== undefined
                      ? isExpected
                        ? expectedNote.name
                        : formatMidiNote(playedMidi, "es", preferFlats)
                      : "?";
                  const slotCls = checked
                    ? isExpected
                      ? "border-green-400/70 bg-green-500/15 text-green-200"
                      : "border-red-400/70 bg-red-500/15 text-red-200"
                    : i === 0
                      ? "border-sky-400/60 bg-sky-400/15 text-sky-200"
                      : playedMidi !== undefined
                        ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-100"
                        : "border-dashed border-zinc-700 bg-zinc-950/60 text-zinc-500";

                  return (
                    <div
                      key={i}
                      className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center ${slotCls}`}
                    >
                      <span className="text-[10px] font-semibold opacity-65">{i + 1}</span>
                      <span className="text-sm font-extrabold leading-tight">{label}</span>
                      {checked && !isExpected && (
                        <span className="mt-0.5 text-[10px] font-bold text-green-300">
                          {expectedNote.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Result feedback OR action bar */}
              {checked && diag ? (
                <div className="flex flex-col items-center gap-3 pt-1">
                  <div
                    role="status"
                    className={`w-full max-w-xl rounded-2xl border-2 px-4 py-3 text-center ${
                      diag.allCorrect
                        ? "border-green-400 bg-green-500/15 text-green-100"
                        : "border-red-400 bg-red-500/15 text-red-100"
                    }`}
                  >
                    {justUnlocked && (
                      <p className="mb-1 text-xs font-bold text-amber-200 sm:text-sm">
                        🎉 ¡Desbloqueaste el Nivel {justUnlocked}!
                      </p>
                    )}
                    <p
                      className={`flex items-center justify-center gap-2 text-xl font-extrabold ${
                        diag.allCorrect ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      <span aria-hidden>{diag.allCorrect ? "✓" : "✕"}</span>
                      {diag.allCorrect ? "¡Escala correcta!" : "Revisá los pasos"}
                    </p>
                    {diag.allCorrect ? (
                      <p className="mt-1 text-xs text-green-100 sm:text-sm">
                        {built.notes.map((n) => n.name).join(" · ")}
                      </p>
                    ) : firstBrokenStep ? (
                      <p className="mt-1 text-xs text-red-100 sm:text-sm">
                        Paso {firstBrokenStep.stepIndex + 1}: hiciste <b>{firstBrokenStep.actualLabel}</b> y tenía que ser{" "}
                        <b>{firstBrokenStep.expectedLabel}</b> → <b>{firstBrokenStep.expectedNoteName}</b>.
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => playScaleMidis(built.notes.map((n) => n.midi))}
                      className="btn btn-ghost px-4 py-2 text-xs sm:text-sm"
                    >
                      <span aria-hidden>↻</span> Escuchar correcta
                    </button>
                    {!diag.allCorrect && (
                      <button
                        type="button"
                        onClick={() => setShowingSolution((s) => !s)}
                        className="btn btn-ghost px-4 py-2 text-xs sm:text-sm"
                      >
                        {showingSolution ? "Ver tu intento" : "Ver solución en piano"}
                      </button>
                    )}
                    <button type="button" onClick={handleStart} className="btn btn-primary px-6 py-2.5 text-sm sm:text-base">
                      <span aria-hidden>▶</span> Otra escala
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3">
                  <button
                    type="button"
                    onClick={handleCheck}
                    disabled={attempt.length < 8}
                    className="btn btn-accent btn-sm"
                  >
                    Comprobar
                  </button>
                  <button
                    type="button"
                    onClick={popNote}
                    disabled={attempt.length <= 1}
                    className="btn btn-ghost btn-sm"
                  >
                    Borrar última
                  </button>
                  <button
                    type="button"
                    onClick={clearAttempt}
                    disabled={attempt.length <= 1}
                    className="btn btn-ghost btn-sm"
                  >
                    Limpiar
                  </button>
                  <button
                    type="button"
                    onClick={handleGiveUp}
                    className="btn btn-ghost btn-sm ml-auto text-zinc-400"
                  >
                    Otra escala
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </SuiteShell>
  );
}
