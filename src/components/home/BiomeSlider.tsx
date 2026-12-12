"use client";

import Link from "next/link";
import { useState } from "react";

export default function BiomeSlider() {
  const [val, setVal] = useState(50);
  const isTropical = val >= 50;

  return (
    <div className="biome-slider overflow-hidden rounded-[28px] border border-[var(--line)] shadow-xl">
      <div
        className="relative p-6 text-white transition-colors duration-300 sm:p-10"
        style={{
          background: isTropical
            ? "linear-gradient(135deg, #06281c 0%, #0f5f2e 55%, #15803d 100%)"
            : "linear-gradient(135deg, #3b1d0f 0%, #7c3518 55%, #b45309 100%)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="chip text-xs font-extrabold">
            {isTropical ? "🌿 Bioma Tropical / Pluvial" : "🏜️ Bioma Desértico / Árido"}
          </span>
          <span className="text-xs font-semibold text-white/80">
            Arrastra el control para comparar parámetros reales
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">
              {isTropical
                ? "Alta humedad, ventilación vertical y lluvia programada"
                : "Radiación UVB intensa, gradiente térmico amplio y baja humedad"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
              {isTropical
                ? "Especies como camaleones velados, geckos crestados y anolis exigen altura útil, follaje denso, agua en movimiento y caída de humedad diurna sin estancamiento de aire."
                : "Especies como dragones barbudos, uromastyx y geckos leopardo necesitan focos halógenos o DHP regulados por termostato dimming, UVB lineal T5 y sustratos secos seguros."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href={isTropical ? "/cuidados/como-mantener-la-humedad-en-un-terrario-tropical/" : "/tipos-de-terrarios/ventajas-de-los-terrarios-deserticos-para-reptiles/"}
                className="btn btn-lime px-4 py-2 text-xs"
              >
                Ver guía de este bioma →
              </Link>
              <Link href="/equipamiento/" className="btn btn-glass px-4 py-2 text-xs">
                Equipamiento compatible
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(isTropical
              ? [
                  ["26–30 °C", "Punto de calor diurno"],
                  ["65–85% HR", "Humedad con ciclos"],
                  ["UVB 6% T5", "Zona Ferguson 1–2"],
                  ["Vertical", "Malla o cristal alto"],
                ]
              : [
                  ["38–42 °C", "Punto de asoleamiento"],
                  ["20–35% HR", "Ambiente seco ventilado"],
                  ["UVB 12–14% T5", "Zona Ferguson 3–4"],
                  ["Horizontal", "PVC o cristal largo"],
                ]
            ).map(([num, label]) => (
              <div key={label} className="glass p-4">
                <p className="font-display text-xl font-extrabold text-[#bef264] sm:text-2xl">{num}</p>
                <p className="mt-1 text-xs text-white/80">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-black/25 p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider">
            <span>🏜️ Árido / Desértico</span>
            <span>🌿 Selva / Tropical</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={val}
            onChange={(e) => setVal(Number(e.target.value))}
            aria-label="Comparador de bioma desértico a tropical"
          />
        </div>
      </div>
    </div>
  );
}
