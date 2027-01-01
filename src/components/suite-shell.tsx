"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LEARN_MODULES, MODULES } from "@/lib/modules";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="BurpEars" className={`inline-flex items-center transition hover:opacity-90 ${className}`}>
      <Image
        src="/images/logo.png"
        alt="BurpEars"
        width={160}
        height={153}
        priority
        className="h-12 w-auto md:h-20"
      />
    </Link>
  );
}

/** Mobile top bar with a hamburger menu + desktop sidebar. */
export function SuiteShell({ children, active }: { children: React.ReactNode; active?: string }) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const practiceModules = MODULES.filter((m) => m.id !== "stats");
  const statsModule = MODULES.find((m) => m.id === "stats")!;
  const nav = (
    <nav aria-label="Principal" className="flex flex-col gap-1 text-sm font-semibold">
      <Link href="/" onClick={() => setOpen(false)} className={`rounded-full px-4 py-2 ${!active ? "bg-[#14d6cc] text-zinc-950" : "text-zinc-300 hover:text-white"}`}>
        Inicio
      </Link>

      <p className="mt-3 px-4 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
        Practicar
      </p>
      {practiceModules.map((m) => (
        <Link key={m.id} href={m.href} onClick={() => setOpen(false)} className={`rounded-full px-4 py-2 ${active === m.id ? "text-zinc-950" : "text-zinc-300 hover:text-white"}`} style={active === m.id ? { background: m.color } : undefined}>
          {m.title}
        </Link>
      ))}

      <p className="mt-3 px-4 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
        Aprender
      </p>
      {LEARN_MODULES.map((m) => (
        <Link key={m.id} href={m.href} onClick={() => setOpen(false)} className={`rounded-full px-4 py-2 ${active === m.id ? "text-zinc-950" : "text-zinc-300 hover:text-white"}`} style={active === m.id ? { background: m.color } : undefined}>
          {m.title}
        </Link>
      ))}

      <div className="mt-3 border-t border-zinc-800/80 pt-3">
        <Link href={statsModule.href} onClick={() => setOpen(false)} className={`block rounded-full px-4 py-2 ${active === statsModule.id ? "text-zinc-950" : "text-zinc-300 hover:text-white"}`} style={active === statsModule.id ? { background: statsModule.color } : undefined}>
          {statsModule.title}
        </Link>
      </div>
    </nav>
  );
  return (
    <div className="min-h-dvh text-zinc-100 md:grid md:h-dvh md:grid-cols-[13rem_1fr] md:overflow-hidden">
      <aside className="hidden border-r border-zinc-800/80 p-5 md:flex md:flex-col md:gap-8">
        <Logo className="justify-center" />
        {nav}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800/60 bg-[#0b0c10]/90 px-4 py-3 backdrop-blur md:hidden">
          <Logo />
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="mobile-nav-menu"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-full p-2 text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14d6cc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0c10] motion-reduce:transition-none"
          >
            <span aria-hidden="true" className="relative flex h-6 w-6 items-center justify-center">
              <span
                className={`absolute block h-0.5 w-4 rounded-full bg-current transition-[transform,opacity] duration-350 ease-in-out motion-reduce:transition-none ${
                  open ? "translate-y-0 rotate-45" : "-translate-y-1.25"
                }`}
              />
              <span
                className={`absolute block h-0.5 w-4 rounded-full bg-current transition-[transform,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
                  open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                }`}
              />
              <span
                className={`absolute block h-0.5 w-4 rounded-full bg-current transition-[transform,opacity] duration-350 ease-in-out motion-reduce:transition-none ${
                  open ? "translate-y-0 -rotate-45" : "translate-y-1.25"
                }`}
              />
            </span>
          </button>
          <div
            id="mobile-nav-menu"
            inert={!open}
            aria-hidden={!open}
            className={`absolute inset-x-4 top-full mt-2 grid origin-top rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/60 transition-[grid-template-rows,opacity,transform] duration-350 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
              open
                ? "grid-rows-[1fr] translate-y-0 scale-100 opacity-100"
                : "pointer-events-none grid-rows-[0fr] -translate-y-3 scale-[0.97] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="p-3">{nav}</div>
            </div>
          </div>
        </header>
        {/* Backdrop: tap outside to close. Rendered outside the sticky header so fixed inset-0 covers the full viewport despite header backdrop-blur. */}
        <button
          type="button"
          aria-label="Cerrar menú"
          aria-hidden={!open}
          tabIndex={-1}
          inert={!open}
          onClick={() => setOpen(false)}
          className={`fixed inset-0 z-30 cursor-default bg-black/50 backdrop-blur-[2px] transition-opacity duration-350 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none md:hidden ${
            open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
        {children}
      </div>
    </div>
  );
}
