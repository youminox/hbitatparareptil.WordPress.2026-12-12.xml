"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_NAME } from "@/lib/site";

const NAV_LINKS = [
  { href: "/tipos-de-terrarios/", label: "Terrarios" },
  { href: "/equipamiento/", label: "Equipamiento" },
  { href: "/accesorios/", label: "Sustratos y Accesorios" },
  { href: "/resenas/", label: "Comparativas" },
  { href: "/cuidados/", label: "Cuidados" },
  { href: "/nutricion/", label: "Nutrición" },
];

export default function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const dark = variant === "dark";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition ${
        dark
          ? "border-white/10 bg-[#071611]/85 text-white backdrop-blur-md"
          : "border-[var(--line)] bg-white/95 text-[var(--rh-ink)] backdrop-blur-md"
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#15803d] to-[#84cc16] text-[#071611] shadow-sm">
            🦎
          </span>
          <span>
            {SITE_NAME}
            <span className="text-[#84cc16]">.net</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold lg:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`transition ${
                dark ? "text-white/85 hover:text-[#bef264]" : "text-[var(--rh-ink)]/85 hover:text-[#15803d]"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/resenas/"
            className="hidden rounded-full bg-gradient-to-r from-[#bef264] to-[#84cc16] px-4 py-2 font-display text-xs font-extrabold text-[#162b05] shadow-xs transition hover:brightness-105 sm:inline-flex"
          >
            Top Equipamiento →
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Abrir menú"
            aria-expanded={open}
            className={`grid h-10 w-10 place-items-center rounded-xl border lg:hidden ${
              dark ? "border-white/20 text-white" : "border-[var(--line)] text-[var(--rh-ink)]"
            }`}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <div
          className={`border-t px-5 py-4 lg:hidden ${
            dark ? "border-white/10 bg-[#071611] text-white" : "border-[var(--line)] bg-white text-[var(--rh-ink)]"
          }`}
        >
          <nav className="grid gap-3 text-sm font-semibold">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-1">
                {l.label}
              </Link>
            ))}
            <Link href="/disenos/" onClick={() => setOpen(false)} className="py-1">
              Diseños y Bioactivos
            </Link>
            <Link href="/salud/" onClick={() => setOpen(false)} className="py-1">
              Salud y Prevención
            </Link>
            <Link href="/sobre-nosotros/" onClick={() => setOpen(false)} className="py-1 text-[#15803d]">
              Sobre Nosotros y Metodología
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
