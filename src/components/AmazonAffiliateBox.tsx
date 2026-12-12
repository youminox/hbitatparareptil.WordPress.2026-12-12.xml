"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  type AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
  inferCategoryType,
} from "@/lib/amazon";

export interface AffiliateCardItem {
  name: string;
  badge?: string;
  query: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  idealFor?: string;
  summary?: string;
  specs?: Record<string, string>;
  pros?: string[];
  cons?: string[];
}

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: AffiliateCardItem[];
}

function ProductIcon({ name }: { name: string }) {
  const kind = inferCategoryType(name);
  const emoji =
    kind === "uvb"
      ? "☀️"
      : kind === "heating"
        ? "🌡️"
        : kind === "humidity"
          ? "💧"
          : kind === "substrate"
            ? "🌿"
            : kind === "nutrition"
              ? "🦗"
              : "🦎";
  return (
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-300/60 bg-emerald-500/15 text-xl">
      <span aria-hidden>{emoji}</span>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Equipamiento recomendado en Amazon",
  sectionSubtitle = "Selección verificada según parámetros herpetológicos reales. Cambia de tienda entre España y EE. UU. cuando quieras.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  if (variant === "inline") {
    const primary = products[0];
    const url = buildAmazonUrl(primary, region);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-emerald-500/45 bg-gradient-to-br from-[#f6fcf8] via-[#eef7f1] to-[#e9f5ee] p-5 shadow-sm sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-950">
            {primary.badge || "Recomendación Técnica"}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "ES" ? "bg-[#84cc16] font-extrabold text-[#162b05]" : "hover:text-emerald-700"
              }`}
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "US" ? "bg-[#84cc16] font-extrabold text-[#162b05]" : "hover:text-emerald-700"
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <ProductIcon name={primary.name} />
            <div>
              <h3 className="font-display text-base font-extrabold leading-snug text-[#0e241d] sm:text-lg">
                {primary.name}
              </h3>
              {(primary.summary || primary.idealFor) && (
                <p className="mt-1 text-xs leading-relaxed text-[#4b6359] sm:text-sm">
                  {primary.summary || `Ideal para: ${primary.idealFor}`}
                </p>
              )}
            </div>
          </div>
          <a
            href={url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-lime shrink-0 px-5 py-3 text-xs sm:text-sm"
          >
            <span>Ver en {storeName}</span>
            <span aria-hidden>→</span>
          </a>
        </div>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-gradient-to-b from-[#f5fbf7] to-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f5f2e]">
            🛒 En {storeName}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2 py-0.5 text-[10px] font-bold text-[#4b6359]">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${region === "ES" ? "font-extrabold text-[#0f5f2e] underline" : ""}`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${region === "US" ? "font-extrabold text-[#0f5f2e] underline" : ""}`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 3).map((prod, idx) => (
            <div key={`${prod.name}-${idx}`} className="rounded-xl border border-[var(--line)] bg-white p-3.5">
              {prod.badge && (
                <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-950">
                  {prod.badge}
                </span>
              )}
              <p className="mt-1.5 text-xs font-extrabold leading-snug text-[#0e241d]">{prod.name}</p>
              <a
                href={buildAmazonUrl(prod, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0f5f2e]"
              >
                <span>Ver precio en {storeName}</span>
                <span>→</span>
              </a>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[10px] leading-tight text-[#4b6359]">
          Afiliado oficial Amazon ({activeTag}). Sin coste extra para ti.
        </p>
      </div>
    );
  }

  // SHOWCASE variant (3 to 6 concrete product cards)
  return (
    <section
      id="productos-recomendados"
      aria-label="Comparativa de productos recomendados en Amazon"
      className="my-12 rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-[#071611] via-[#0c261d] to-[#1a130b] p-6 text-white shadow-xl sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#84cc16]/20 px-3 py-1 text-xs font-extrabold text-[#bef264]">
            🛒 Selección Verificada ReptilHabitat · {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs text-white/70 sm:text-sm">{sectionSubtitle}</p>
        </div>

        <div className="shrink-0 self-start rounded-xl border border-white/15 bg-white/10 p-1 text-xs sm:self-center">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                region === "ES" ? "bg-[#84cc16] text-[#162b05]" : "text-white/75 hover:text-white"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                region === "US" ? "bg-[#84cc16] text-[#162b05]" : "text-white/75 hover:text-white"
              }`}
            >
              🇺🇸 Amazon.com
            </button>
          </div>
        </div>
      </div>

      <div className={`mt-6 grid gap-5 ${products.length >= 4 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {products.slice(0, 6).map((product, index) => {
          const url = buildAmazonUrl(product, region);
          const featured = index === 0;
          return (
            <div
              key={`${product.name}-${index}`}
              className={`flex flex-col justify-between rounded-2xl p-5 ${
                featured
                  ? "border-2 border-[#84cc16] bg-gradient-to-b from-[#f6fcf8] to-white text-[#0e241d]"
                  : "border border-white/15 bg-white/95 text-[#0e241d]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      featured ? "bg-[#84cc16] text-[#162b05]" : "bg-emerald-100 text-emerald-950"
                    }`}
                  >
                    {product.badge || `#${index + 1} Recomendado`}
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-3">
                  <ProductIcon name={product.name} />
                  <h3 className="font-display text-base font-extrabold leading-snug text-[#0e241d]">
                    {product.name}
                  </h3>
                </div>

                {(product.summary || product.idealFor) && (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4b6359]">
                    {product.summary || `Ideal para: ${product.idealFor}`}
                  </p>
                )}

                {product.specs && Object.keys(product.specs).length > 0 && (
                  <dl className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#eef7f1] p-2.5 text-[11px]">
                    {Object.entries(product.specs).slice(0, 4).map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-bold text-[#0f5f2e]">{k}</dt>
                        <dd className="text-[#0e241d]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {product.pros && product.pros.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-emerald-100 pt-2.5 text-xs text-[#1c332b]">
                    {product.pros.slice(0, 3).map((p) => (
                      <li key={p} className="flex items-start gap-1.5">
                        <span className="font-extrabold text-[#15803d]">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {product.cons && product.cons.length > 0 && (
                  <ul className="mt-1.5 space-y-1 text-xs text-[#6b4436]">
                    {product.cons.slice(0, 2).map((c) => (
                      <li key={c} className="flex items-start gap-1.5">
                        <span className="font-extrabold text-[#c25e36]">✕</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-4 border-t border-emerald-100 pt-3">
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold transition sm:text-sm ${
                    featured
                      ? "bg-gradient-to-r from-[#bef264] to-[#84cc16] text-[#162b05] hover:brightness-105"
                      : "bg-[#0e241d] text-white hover:bg-[#15803d]"
                  }`}
                >
                  <span>Ver precio en {storeName}</span>
                  <span aria-hidden>→</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-[11px] text-white/55">
        * En calidad de Afiliado de Amazon ({activeTag}), ReptilHabitat.net obtiene ingresos por compras adscritas sin coste adicional para ti.
      </p>
    </section>
  );
}
