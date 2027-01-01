"use client";
import { useId, useRef } from "react";
import { ACTIVITY_INFO, type ActivityId } from "@/lib/activity-info";

interface Props {
  activity: ActivityId;
}

/** Compact `(i)` button next to an activity heading that opens a native <dialog> explaining how it works and why. */
export function ActivityInfoButton({ activity }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const info = ACTIVITY_INFO[activity];
  if (!info) return null;

  const open = () => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  };

  const close = () => {
    const d = ref.current;
    if (d?.open) d.close();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Información sobre ${info.title}`}
        title={`Cómo funciona ${info.title}`}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-700/90 bg-zinc-900/80 text-zinc-400 transition hover:border-emerald-400/70 hover:bg-zinc-800 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:h-7 sm:w-7"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="7.5" r="1.35" fill="currentColor" stroke="none" />
          <path d="M12 11.5v5.5" />
        </svg>
      </button>

      <dialog
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
        aria-labelledby={titleId}
        className="m-auto w-[min(92vw,32rem)] max-h-[88dvh] overflow-y-auto rounded-3xl border border-emerald-400/35 bg-zinc-900 p-0 text-left text-zinc-100 shadow-2xl shadow-black/70"
      >
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-extrabold tracking-tight text-emerald-400 sm:text-xl">
                {info.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {info.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-xs text-zinc-400 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              ✕
            </button>
          </div>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Cómo funciona
            </h3>
            <ul className="flex flex-col gap-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
              {info.howItWorks.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span aria-hidden className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-[11px] font-bold text-emerald-300">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3.5 sm:p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Sentido musical
            </h3>
            <div className="flex flex-col gap-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {info.musicalSense.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {info.tip && (
            <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-100 sm:text-sm">
              <strong className="font-bold text-emerald-300">Tip: </strong>
              {info.tip}
            </p>
          )}

          <button
            type="button"
            onClick={close}
            className="btn btn-primary w-full py-2.5 text-sm sm:text-base"
          >
            Entendido
          </button>
        </div>
      </dialog>
    </>
  );
}
