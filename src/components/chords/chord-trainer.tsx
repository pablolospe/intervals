"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityInfoButton } from "@/components/activity-info-button";
import { PianoKeyboard, type KeyHighlight } from "@/components/piano-keyboard";
import { useHydrated } from "@/components/store-hydrator";
import { SuiteShell } from "@/components/suite-shell";
import { SynthEngine } from "@/lib/audio/synth-engine";
import {
  buildTriadMidi,
  formatSpelling,
  formatTriadNotes,
  getTriad,
  TRIADS,
} from "@/lib/theory";
import {
  CHORD_UNLOCK_STREAK,
  qualifiesForUnlock,
  useChords,
  type ChordLevel,
  type ChordTarget,
} from "@/store/chord-store";

const LEVELS: readonly { id: ChordLevel; label: string; hint: string }[] = [
  { id: 1, label: "Nivel 1", hint: "Mayor · menor" },
  { id: 2, label: "Nivel 2", hint: "Mayor · menor · Dism." },
  { id: 3, label: "Nivel 3", hint: "Mayor · menor · Dism. · Aum." },
];

export function ChordTrainer() {
  const { level, unlockedLevel, unlockStreak, enabled, stats, target, answer, checked, justUnlocked } = useChords();
  const { setLevel, toggleQuality, newChord, guess, giveUp } = useChords.getState();
  const hydrated = useHydrated();
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const synthRef = useRef<SynthEngine | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
      synthRef.current?.stopAll();
      void ctxRef.current?.close();
      synthRef.current = null;
      ctxRef.current = null;
      setPlaying(false);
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

  const playMidis = (midis: readonly number[], arpeggioDelay = 0) => {
    const synth = ensureSynth();
    window.clearTimeout(timerRef.current);
    synth.stopAll();
    setPlaying(true);
    const secs = synth.playChord(midis, { duration: 1.45, arpeggioDelay });
    timerRef.current = window.setTimeout(() => setPlaying(false), Math.max(400, secs * 1000));
  };

  const stop = () => {
    window.clearTimeout(timerRef.current);
    synthRef.current?.stopAll();
    setPlaying(false);
  };

  const playTarget = (t: ChordTarget, arpeggio = false) => {
    playMidis(buildTriadMidi(t.rootMidi, t.quality), arpeggio ? 0.16 : 0);
  };

  const startNew = () => {
    const next = newChord();
    playTarget(next, false);
  };

  const handleGiveUp = () => {
    const next = giveUp();
    if (next) playTarget(next, false);
  };

  const targetDef = target ? getTriad(target.quality) : null;
  const answerDef = answer ? getTriad(answer) : null;
  const isRight = checked && target !== null && answer === target.quality;

  const pianoRange = useMemo(() => {
    if (!target) return { startMidi: 48, endMidi: 60 };
    const base = Math.floor(target.rootMidi / 12) * 12;
    const top = target.rootMidi + 8;
    return { startMidi: base, endMidi: top > base + 12 ? base + 24 : base + 12 };
  }, [target]);

  const resultHighlights = useMemo<Record<number, KeyHighlight>>(() => {
    if (!target || !checked) return {};
    const midis = buildTriadMidi(target.rootMidi, target.quality);
    return {
      [midis[0]]: { tone: "root", badge: "1" },
      [midis[1]]: { tone: "selected", badge: "3" },
      [midis[2]]: { tone: "target", badge: "5" },
    };
  }, [target, checked]);

  const enabledCount = TRIADS.filter((t) => enabled[t.id]).length;

  return (
    <SuiteShell active="chords">
      <main
        data-theme="chords"
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-3 p-2.5 pb-8 text-zinc-100 sm:gap-3.5 sm:p-4 md:overflow-y-auto"
      >
        {/* Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-emerald-400 sm:text-3xl">
              acordes tríadas
            </h1>
            <ActivityInfoButton activity="chords" />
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

        {/* Playback & filters card */}
        <section className="card flex shrink-0 flex-col gap-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (playing ? stop() : target ? playTarget(target, false) : startNew())}
              className={`btn h-11 flex-1 gap-2 text-sm font-extrabold sm:h-12 sm:flex-none sm:min-w-48 sm:px-7 sm:text-base ${
                playing ? "btn-danger" : "btn-primary"
              }`}
            >
              <span aria-hidden>{playing ? "■" : target ? "↻" : "▶"}</span>
              {playing ? "Detener" : target ? "Repetir" : "Escuchar acorde"}
            </button>

            <button
              type="button"
              disabled={!target}
              onClick={() => target && playTarget(target, true)}
              className="btn btn-ghost h-11 px-4 text-xs sm:h-12 sm:px-5 sm:text-sm"
              title="Ayuda libre: escucha las 3 notas una por una sin afectar tu racha"
            >
              <span aria-hidden>🎵</span> Arpegiar
            </button>

            <Link
              href="/aprender/acordes"
              className="ml-auto rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Repasar →
            </Link>
          </div>

          {/* Levels + toggleable chips (Células rítmicas style) */}
          <div className="flex flex-col gap-2.5 border-t border-zinc-800/80 pt-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="radiogroup"
                aria-label="Nivel"
                className="inline-flex rounded-full border border-zinc-800 bg-zinc-950/70 p-0.5 text-xs font-semibold"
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
                          ? `Alcanzá ${CHORD_UNLOCK_STREAK} seguidos en el Nivel ${unlockedLevel} para desbloquear (${lv.hint})`
                          : lv.hint
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-45 ${
                        on ? "bg-emerald-400 text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"
                      }`}
                    >
                      {locked && <span aria-hidden className="text-[10px]">🔒</span>}
                      {lv.label}
                    </button>
                  );
                })}
              </div>
              {unlockedLevel < 3 && (
                <span className="text-[11px] text-zinc-400">
                  {level === unlockedLevel && qualifiesForUnlock(level, enabled)
                    ? `${Math.min(unlockStreak, CHORD_UNLOCK_STREAK)}/${CHORD_UNLOCK_STREAK} seguidos para Nivel ${unlockedLevel + 1}`
                    : `Activá todos los acordes del Nivel ${unlockedLevel} para desbloquear el Nivel ${unlockedLevel + 1}`}
                </span>
              )}
            </div>

            <div role="group" aria-label="Tipos de acordes activos" className="flex flex-wrap items-center gap-1.5">
              {TRIADS.map((t) => {
                const on = enabled[t.id];
                const cantDisable = on && enabledCount <= 2;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    disabled={cantDisable}
                    onClick={() => {
                      stop();
                      toggleQuality(t.id);
                    }}
                    className="chip h-8 gap-1.5 px-2.5 text-xs"
                  >
                    <span aria-hidden className="text-[11px]">{on ? "✓" : "○"}</span>
                    <span>{t.shortName.es}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Answer / Result area */}
        <section className="card relative flex flex-col gap-3 p-3.5 sm:p-5">
          {!target ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-zinc-300 sm:text-base">
                Apretá <b>«Escuchar acorde»</b> y elegí qué tríada sonó.
              </p>
              <button type="button" onClick={startNew} className="btn btn-primary px-6 py-3 text-base">
                <span aria-hidden>▶</span> Escuchar acorde
              </button>
            </div>
          ) : checked && targetDef ? (
            <div className="flex flex-col items-center gap-3.5">
              {justUnlocked && (
                <div className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-amber-400/15 px-4 py-2 text-center text-xs font-bold text-amber-200 sm:text-sm">
                  🎉 ¡Desbloqueaste el Nivel {justUnlocked}! Ya podés probarlo arriba.
                </div>
              )}

              <div
                role="status"
                className={`w-full max-w-lg rounded-2xl border-2 px-4 py-3 text-center ${
                  isRight
                    ? "border-green-400 bg-green-500/15 text-green-100"
                    : "border-red-400 bg-red-500/15 text-red-100"
                }`}
              >
                <p
                  className={`flex items-center justify-center gap-2 text-xl font-extrabold sm:text-2xl ${
                    isRight ? "text-green-300" : "text-red-300"
                  }`}
                >
                  <span aria-hidden>{isRight ? "✓" : "✕"}</span>
                  {isRight ? "¡Clavado!" : `Era ${targetDef.name.es}`}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  <span aria-hidden className="mr-1">{targetDef.emoji}</span>
                  {formatSpelling(target.rootSpelling)} {targetDef.shortName.es} ·{" "}
                  <span className="text-zinc-200">
                    {formatTriadNotes(target.rootSpelling, target.quality).join(" · ")}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-zinc-300">
                  {targetDef.feel} (+{targetDef.thirds[0]} / +{targetDef.thirds[1]} semitonos)
                </p>
              </div>

              <div className="w-full max-w-lg">
                <PianoKeyboard
                  startMidi={pianoRange.startMidi}
                  endMidi={pianoRange.endMidi}
                  highlights={resultHighlights}
                  showLabels
                  interactive={false}
                  ariaLabel={`Acorde ${formatSpelling(target.rootSpelling)} ${targetDef.name.es}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {!isRight && answer && answerDef && (
                  <>
                    <button
                      type="button"
                      onClick={() => playMidis(buildTriadMidi(target.rootMidi, answer), 0)}
                      className="btn btn-ghost px-3.5 py-2 text-xs sm:text-sm"
                    >
                      ↻ Tu respuesta ({answerDef.shortName.es})
                    </button>
                    <button
                      type="button"
                      onClick={() => playTarget(target, false)}
                      className="btn btn-ghost px-3.5 py-2 text-xs sm:text-sm"
                    >
                      ↻ Correcto ({targetDef.shortName.es})
                    </button>
                  </>
                )}
                <button type="button" onClick={startNew} className="btn btn-primary px-6 py-2.5 text-sm sm:text-base">
                  <span aria-hidden>▶</span> Otro acorde
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  ¿Qué tipo de tríada sonó?
                </h2>
                <button
                  type="button"
                  onClick={handleGiveUp}
                  disabled={playing}
                  title="Salta a otro acorde, pero cuenta como error y corta la racha"
                  className="btn btn-ghost btn-sm text-zinc-400"
                >
                  Me rindo
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {TRIADS.map((t) => {
                  const active = enabled[t.id];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!active}
                      onClick={() => guess(t.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-4 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:p-5 ${
                        active
                          ? "border-zinc-700 bg-zinc-900/90 text-white shadow-[0_4px_0_0_#18181b] hover:border-emerald-400 hover:bg-emerald-400/10 active:translate-y-0.5 active:shadow-[0_1px_0_0_#18181b]"
                          : "border-zinc-800/70 bg-zinc-950/40 text-zinc-600 opacity-40"
                      }`}
                    >
                      <span aria-hidden className="text-2xl sm:text-3xl">{t.emoji}</span>
                      <span className="text-base font-extrabold sm:text-lg">{t.name.es}</span>
                      <span className="text-[11px] text-zinc-400">{t.feel}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>
    </SuiteShell>
  );
}
