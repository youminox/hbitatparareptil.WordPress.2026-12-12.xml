"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import OpenChatButton from "@/components/OpenChatButton";

export default function Hero({
  featuredImage,
  featuredTitle,
  featuredPath,
  publishedCount,
}: {
  featuredImage: string | null;
  featuredTitle: string;
  featuredPath: string;
  publishedCount: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  }

  function handleLeave() {
    if (cardRef.current) {
      cardRef.current.style.transform = "rotateY(0deg) rotateX(0deg)";
    }
  }

  return (
    <section className="hero pt-[108px] pb-20 sm:pt-[124px] sm:pb-24">
      <div className="hero-aurora" />
      <div className="hero-grid" />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.95fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip text-[#bef264]">🦎 Herpetología Técnica en Español</span>
            <span className="chip text-white/85">{publishedCount}+ guías verificadas activas</span>
          </div>

          <h1 className="hero-title mt-5 text-white">
            Terrarios y hábitats{" "}
            <span className="text-gradient">calibrados con precisión</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Ingeniería climática para reptiles sin improvisación: dimensiones exactas por especie,
            iluminación UVB según Zona de Ferguson, termostatos PID/dimming, sustratos seguros y
            comparativas reales en Amazon España y EE. UU.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/tipos-de-terrarios/" className="btn btn-lime shine text-sm sm:text-base">
              Explorar Terrarios →
            </Link>
            <Link href="/resenas/" className="btn btn-glass text-sm sm:text-base">
              Comparativas de Equipo
            </Link>
            <OpenChatButton label="Preguntar al Asesor IA" className="btn btn-glass text-sm sm:text-base" />
          </div>

          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
            {[
              ["UVB T5 HO", "Zonas Ferguson 1–4"],
              ["Gradiente °C", "Termostatos PID/Dim"],
              ["Bioactivos", "Sustratos 0% riesgo"],
            ].map(([top, sub]) => (
              <div key={top} className="glass px-3 py-3">
                <p className="font-display text-sm font-extrabold text-[#bef264] sm:text-base">{top}</p>
                <p className="mt-0.5 text-[11px] text-white/70">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="tilt-stage">
          <div
            ref={cardRef}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className="tilt-card relative mx-auto max-w-[490px] rounded-[30px] border border-white/15 bg-white/10 p-4 shadow-2xl"
          >
            {featuredImage ? (
              <Link href={featuredPath} className="group block overflow-hidden rounded-2xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0e241d]">
                  <Image
                    src={featuredImage}
                    alt={featuredTitle}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 490px"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#071611]/85 px-3 py-1 text-xs font-extrabold text-[#bef264]">
                    Guía destacada con foto real
                  </span>
                </div>
                <div className="mt-3 px-1">
                  <p className="font-display text-lg font-extrabold leading-snug text-white group-hover:text-[#bef264]">
                    {featuredTitle}
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    Ver análisis completo, tabla comparativa y equipamiento →
                  </p>
                </div>
              </Link>
            ) : (
              <div className="rounded-2xl bg-[#0b231b] p-8 text-center">
                <p className="text-4xl">🦎</p>
                <p className="mt-3 font-display text-xl font-extrabold text-white">
                  Ingeniería de Terrarios
                </p>
                <p className="mt-2 text-sm text-white/70">
                  Parámetros exactos para especies desérticas, tropicales y semiacuáticas.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
