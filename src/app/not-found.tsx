import Link from "next/link";
import { SuiteShell } from "@/components/suite-shell";
import { MODULES } from "@/lib/modules";

export const metadata = { title: "Página no encontrada — BurpEars" };

export default function NotFound() {
  const quickLinks = MODULES.filter((m) => m.id !== "stats").slice(0, 3);

  return (
    <SuiteShell>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-4 py-12 text-center text-zinc-100">
        <div className="flex flex-col items-center gap-2">
          <span className="rounded-full border border-zinc-700/80 bg-zinc-900 px-3 py-1 font-mono text-xs font-bold tracking-widest text-zinc-400">
            ERROR 404
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Esta nota se fue de escala
          </h1>
          <p className="max-w-md text-sm text-zinc-400 sm:text-base">
            No encontramos la página que buscabas. Volvé al inicio o elegí una actividad para seguir entrenando.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#14d6cc] px-7 py-3.5 text-base font-bold text-zinc-950 shadow-[0_4px_0_0_#0b6f6b] transition hover:brightness-110 active:translate-y-0.5 active:shadow-[0_1px_0_0_#0b6f6b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Ir al inicio <span aria-hidden>→</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {quickLinks.map((m) => (
            <Link
              key={m.id}
              href={m.href}
              className="rounded-full border border-zinc-800 bg-zinc-900/80 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800 sm:text-sm"
            >
              {m.title}
            </Link>
          ))}
        </div>
      </main>
    </SuiteShell>
  );
}
