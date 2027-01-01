import Link from "next/link";
import { ChordsArt, DegreesArt, EarArt, MouthArt, RhythmArt, ScalesArt, StatsArt } from "@/components/illustrations";
import { SuiteShell } from "@/components/suite-shell";
import { LEARN_MODULES, MODULES } from "@/lib/modules";

export const metadata = { title: "BurpEars — entrená tus orejas" };

const ART = {
  recognize: EarArt,
  sing: MouthArt,
  rhythm: RhythmArt,
  chords: ChordsArt,
  scales: ScalesArt,
  degrees: DegreesArt,
  stats: StatsArt,
} as const;

export default function Home() {
  const practiceModules = MODULES.filter((m) => m.id !== "stats");
  const statsModule = MODULES.find((m) => m.id === "stats")!;
  const hasOddPractice = practiceModules.length % 2 === 1;

  return (
    <SuiteShell>
      <main className="flex-1 px-3.5 pt-3 pb-10 md:overflow-y-auto md:px-8 md:py-8">
        {/* Practicar */}
        <section aria-label="Practicar" className="mx-auto max-w-5xl xl:max-w-6xl">
          <div className="mb-2.5 flex items-center gap-2 px-1">
            <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
              Practicar
            </span>
            <p className="text-xs text-zinc-400">Elegí un entrenamiento y sumá racha.</p>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-3">
            {practiceModules.map((m, idx) => {
              const Art = ART[m.id];
              const spanMobile = hasOddPractice && idx === practiceModules.length - 1;
              return (
                <li key={m.id} className={spanMobile ? "col-span-2 lg:col-span-1" : ""}>
                  <Link
                    href={m.href}
                    className={`group flex h-full rounded-3xl border-2 border-zinc-800 bg-zinc-950/90 transition hover:border-zinc-600 hover:bg-zinc-900/70 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex-col md:items-center md:gap-3 md:rounded-[2.25rem] md:p-6 md:text-center ${
                      spanMobile
                        ? "flex-row items-center gap-3.5 p-3.5 text-left"
                        : "flex-col items-center justify-between gap-2.5 p-3.5 text-center"
                    }`}
                  >
                    <Art
                      className={
                        spanMobile
                          ? "h-16 w-20 shrink-0 transition-transform duration-200 group-hover:scale-105 md:h-40 md:w-full"
                          : "h-20 w-full transition-transform duration-200 group-hover:scale-105 md:h-40"
                      }
                    />
                    <div
                      className={`flex min-w-0 flex-1 flex-col md:items-center md:gap-2 ${
                        spanMobile ? "items-start gap-1" : "w-full items-center gap-1"
                      }`}
                    >
                      <h2 className="text-base font-extrabold leading-tight text-white md:text-2xl">
                        {m.title}
                      </h2>
                      <p className="hidden max-w-[16rem] flex-1 text-sm text-zinc-300 md:block">
                        {m.desc}
                      </p>
                      {spanMobile && (
                        <p className="line-clamp-2 text-xs text-zinc-400 md:hidden">{m.desc}</p>
                      )}
                    </div>
                    <span
                      style={{ background: m.color }}
                      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-bold text-zinc-950 transition group-hover:brightness-110 md:mt-1 md:w-full md:px-6 md:py-3 md:text-base ${
                        spanMobile ? "px-3.5 py-2 text-xs" : "w-full px-3 py-1.5 text-xs"
                      }`}
                    >
                      {m.cta} <span aria-hidden>→</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Aprender */}
        <section aria-label="Aprender" className="mx-auto mt-5 max-w-5xl md:mt-7 xl:max-w-6xl">
          <div className="mb-2.5 flex items-center gap-2 px-1">
            <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300 ring-1 ring-sky-400/30">
              Aprender
            </span>
            <p className="text-xs text-zinc-400">Fichas y ejemplos para escuchar sin puntaje.</p>
          </div>

          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
            {LEARN_MODULES.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-sky-400/30 bg-zinc-950/90 px-4 py-3 transition hover:border-sky-400/70 hover:bg-zinc-900/70 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 md:flex-col md:items-start md:rounded-3xl md:border-2 md:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-extrabold text-white md:text-lg">{item.title}</h2>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400 md:line-clamp-none md:mt-1 md:text-sm md:text-zinc-300">
                      {item.desc}
                    </p>
                  </div>
                  <span
                    style={{ background: item.color }}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-zinc-950 transition group-hover:brightness-110 md:mt-2 md:px-4 md:py-2"
                  >
                    {item.cta} <span aria-hidden>→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Resultados */}
        <section aria-label="Resultados" className="mx-auto mt-5 max-w-5xl md:mt-7 xl:max-w-6xl">
          <Link
            href={statsModule.href}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-violet-400/30 bg-zinc-950/90 px-4 py-3.5 transition hover:border-violet-400/70 hover:bg-zinc-900/70 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 md:rounded-3xl md:border-2 md:p-5"
          >
            <div className="flex min-w-0 items-center gap-3 md:gap-4">
              <StatsArt className="h-10 w-12 shrink-0 md:h-12 md:w-14" />
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-white md:text-xl">{statsModule.title}</h2>
                <p className="truncate text-xs text-zinc-400 md:text-sm md:text-zinc-300">
                  {statsModule.desc}
                </p>
              </div>
            </div>
            <span
              style={{ background: statsModule.color }}
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition group-hover:brightness-110 md:px-5 md:py-2.5 md:text-sm"
            >
              Ver <span aria-hidden>→</span>
            </span>
          </Link>
        </section>
      </main>
    </SuiteShell>
  );
}
