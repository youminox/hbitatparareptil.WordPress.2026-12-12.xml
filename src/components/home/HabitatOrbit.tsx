"use client";

import Link from "next/link";
import { useState } from "react";

const PILLARS = [
  { k: "uvb", icon: "☀️", name: "Iluminación UVB T5", role: "Síntesis de Vitamina D3", d: "Los tubos lineales T5 HO con reflector ofrecen un gradiente UV seguro y uniforme que previene la Enfermedad Metabólica Ósea.", href: "/cuidados/la-importancia-de-la-iluminacion-uvb-para-reptiles/" },
  { k: "thermo", icon: "🌡️", name: "Termostato PID / Dim", role: "Seguridad térmica 24/7", d: "Ninguna manta, panel radiante ni bombilla debe funcionar sin termostato con sonda calibrada. Protege contra quemaduras.", href: "/accesorios/como-instalar-un-termostato-en-un-terrario/" },
  { k: "heat", icon: "🔥", name: "Calor Infrarrojo (DHP)", role: "Termorregulación profunda", d: "Combina calor diurno biodisponible (halógena o Deep Heat Projector) con caída térmica nocturna natural.", href: "/equipamiento/mejores-sistemas-de-calefaccion-para-terrarios-de-reptiles/" },
  { k: "rain", icon: "💧", name: "Lluvia y Humedad", role: "Hidratación y muda limpia", d: "Sistemas de nebulización programable con agua de ósmosis mantienen el % HR exacto en especies tropicales.", href: "/accesorios/como-instalar-un-sistema-de-riego-automatico-en-un-terrario/" },
  { k: "sub", icon: "🌿", name: "Sustrato Seguro", role: "Cero impactación y drenaje", d: "Mezclas orgánicas libres de fertilizantes, fibra de coco y capas de drenaje bioactivas adaptadas a cada especie.", href: "/accesorios/mejores-sustratos-terrarios-reptiles/" },
  { k: "vent", icon: "🌬️", name: "Ventilación Cruzada", role: "Prevención respiratoria", d: "Un intercambio de aire constante evita hongos, condensación excesiva e infecciones respiratorias.", href: "/equipamiento/como-instalar-un-sistema-de-ventilacion-en-un-terrario/" },
  { k: "hide", icon: "🪨", name: "Refugios Térmicos", role: "Reducción de estrés", d: "Dos cuevas opacas ajustadas (zona cálida y fresca) más cueva húmeda garantizan seguridad conductual.", href: "/accesorios/la-importancia-de-los-escondites-en-un-terrario-de-reptiles/" },
  { k: "calc", icon: "🦴", name: "Calcio y Nutrición", role: "Ratio Ca:P equilibrado", d: "Insectos alimentados previamente (gut-loading) y espolvoreo pautado con calcio puro y D3 según nivel UVB.", href: "/nutricion/suplementos-nutricionales-para-reptiles-cuales-elegir/" },
];

export default function HabitatOrbit() {
  const [active, setActive] = useState(PILLARS[0]);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
      <div className="mx-auto w-full max-w-[390px]">
        <div className="orbit">
          <div className="orbit-ring" />
          <div className="orbit-ring r2" />
          <div className="absolute inset-[31%] grid place-items-center rounded-full bg-gradient-to-br from-[#071611] to-[#15803d] p-4 text-center text-white shadow-xl">
            <div>
              <span className="text-3xl" aria-hidden>{active.icon}</span>
              <p className="mt-1 font-display text-xs font-extrabold leading-tight">{active.name}</p>
            </div>
          </div>

          <div className="orbit-spin">
            {PILLARS.map((item, i) => {
              const angle = (i / PILLARS.length) * Math.PI * 2;
              const x = 50 + 44 * Math.cos(angle);
              const y = 50 + 44 * Math.sin(angle);
              const selected = item.k === active.k;
              return (
                <div
                  key={item.k}
                  className="orbit-item absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    onClick={() => setActive(item)}
                    aria-label={item.name}
                    className={`grid h-12 w-12 cursor-pointer place-items-center rounded-2xl border text-xl shadow-md transition ${
                      selected
                        ? "border-[#84cc16] bg-[#0e241d] text-white scale-110"
                        : "border-[var(--line)] bg-white hover:border-[#15803d]"
                    }`}
                  >
                    <span aria-hidden>{item.icon}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <span className="eyebrow">8 Pilares de un Terrario Saludable</span>
        <h2 className="section-title mt-3 text-[#0e241d]">
          Anatomía de un hábitat <span className="text-[#15803d]">sin fallos</span>
        </h2>
        <p className="mt-3 text-base text-[var(--muted)]">
          Pulsa cualquier componente de la órbita para consultar su función biológica y la guía técnica correspondiente.
        </p>

        <div className="mt-6 rounded-3xl border border-[var(--line)] bg-[#f7fbf8] p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#15803d]/15 text-2xl">
              {active.icon}
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803d]">{active.role}</p>
              <h3 className="font-display text-2xl font-extrabold text-[#0e241d]">{active.name}</h3>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#355246] sm:text-base">{active.d}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={active.href} className="btn btn-primary px-5 py-2.5 text-xs sm:text-sm">
              Leer guía técnica →
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PILLARS.map((p) => (
            <button
              key={p.k}
              type="button"
              onClick={() => setActive(p)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition ${
                p.k === active.k
                  ? "border-[#15803d] bg-[#15803d] text-white"
                  : "border-[var(--line)] bg-white text-[#4b6359] hover:border-[#15803d]"
              }`}
            >
              {p.icon} {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
