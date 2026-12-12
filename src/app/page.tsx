import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import ClientEffects from "@/components/ClientEffects";
import SplitHeading from "@/components/SplitHeading";
import ArticleCard from "@/components/ArticleCard";
import OpenChatButton from "@/components/OpenChatButton";
import { JsonLd } from "@/components/Breadcrumbs";
import Hero from "@/components/home/Hero";
import BiomeSlider from "@/components/home/BiomeSlider";
import HabitatOrbit from "@/components/home/HabitatOrbit";
import HabitatCounters from "@/components/home/HabitatCounters";
import {
  getCategories,
  getFeaturedVisualArticles,
  getHomeRecentArticles,
  getPublishedArticles,
  getPublishedByCategory,
} from "@/lib/content";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_NAME}: Terrarios, Iluminación UVB, Equipamiento y Cuidados de Reptiles`,
  description:
    "Guía técnica en español para diseñar terrarios seguros, elegir lámparas UVB T5, termostatos PID, sustratos y cuidar cada especie de reptil con parámetros reales.",
  alternates: { canonical: `${SITE_URL}/` },
};

const CLAIMS_1 = [
  "Gradiente Térmico Calibrado",
  "UVB Lineal T5 HO (Ferguson 1–4)",
  "Termostatos PID y Dimming",
  "Sustratos 0% Impactación",
  "Sistemas de Lluvia Automáticos",
  "Terrarios de PVC, Vidrio y Malla",
];

const CLAIMS_2 = [
  "Gecko Leopardo",
  "Dragón Barbudo",
  "Camaleón Velado",
  "Pitón Bola",
  "Gecko Crestado",
  "Serpiente del Maíz",
  "Tortuga Rusa y Sulcata",
  "Montajes Bioactivos",
];

const HOME_FAQS = [
  {
    q: "¿Qué diferencia a un terrario seguro de un montaje improvisado?",
    a: "Un terrario seguro se diseña a partir de las medidas mínimas adultas de la especie, mantiene un gradiente térmico controlado por termostato con sonda, emite radiación UVB lineal T5 adecuada a su Zona de Ferguson y usa un sustrato libre de polvo tóxico o riesgo de impactación.",
  },
  {
    q: "¿Por qué son mejores los tubos UVB T5 HO que las bombillas compactas?",
    a: "Los tubos lineales T5 HO con reflector proyectan un espectro UVB uniforme sobre la zona de asoleamiento durante 12 meses, mientras que muchas bombillas espirales pierden intensidad en pocos meses y crean picos estrechos difíciles de regular.",
  },
  {
    q: "¿Necesito un termostato aunque use una manta térmica de baja potencia?",
    a: "Sí, siempre. Sin termostato con sonda, incluso una manta de 14–20 W puede superar los 45 °C en verano o bajo sustrato comprimido y provocar quemaduras térmicas graves en el vientre del reptil.",
  },
  {
    q: "¿Cómo funcionan las recomendaciones de Amazon España y Amazon EE. UU.?",
    a: "ReptilHabitat detecta automáticamente tu región para mostrarte enlaces en Amazon.es (España/Europa) o Amazon.com (EE. UU./Latinoamérica), con un selector manual en cada tarjeta para cambiar de tienda al instante sin coste adicional.",
  },
];

const CAT_ICONS: Record<string, string> = {
  terrarium: "🦎",
  thermostat: "🌡️",
  substrate: "🌿",
  star: "🏆",
  leaf: "🪴",
  care: "📋",
  food: "🦗",
  health: "🩺",
  behavior: "🧠",
  egg: "🥚",
  bulb: "💡",
};

export default function HomePage() {
  const categories = getCategories();
  const published = getPublishedArticles();
  const visualGallery = getFeaturedVisualArticles(20);
  const recent = getHomeRecentArticles(9);

  const heroItem = visualGallery[0] || published.find((a) => Boolean(a.image)) || null;
  const transactionalCount = published.filter((a) => a.type === "transactional").length;
  const informationalCount = published.filter((a) => a.type === "informational").length;

  const catNameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE_URL}/#webpage`,
              url: `${SITE_URL}/`,
              name: `${SITE_NAME} — ${SITE_TAGLINE}`,
              inLanguage: "es",
              isPartOf: { "@id": `${SITE_URL}/#website` },
            },
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/#faq`,
              mainEntity: HOME_FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />

      <main>
        {/* 1. Hero 60fps */}
        <Hero
          featuredImage={heroItem?.image?.src || null}
          featuredTitle={heroItem?.title || "Guía Técnica de Terrarios y Hábitats"}
          featuredPath={heroItem?.path || "/tipos-de-terrarios/"}
          publishedCount={published.length}
        />

        {/* 2. Doble Cinta Marquee */}
        <div className="relative border-b border-[var(--line)] bg-white py-5">
          <div className="marquee">
            {[0, 1].map((k) => (
              <div key={k} className="marquee-track font-display text-base font-bold text-[#0e241d]/85 sm:text-lg" aria-hidden={k === 1}>
                {CLAIMS_1.map((t) => (
                  <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                    <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#84cc16] to-[#15803d]" />
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="marquee reverse mt-3" aria-hidden>
            {[0, 1].map((k) => (
              <div key={k} className="marquee-track text-xs font-bold uppercase tracking-[0.14em] text-[#c25e36]/80">
                {CLAIMS_2.map((t) => (
                  <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Sección Obligatoria: Galería Visual de Artículos Destacados con Fotografía Realista (.webp < 100 KB) */}
        {visualGallery.length > 0 && (
          <section id="comparativas-destacadas" className="wrap py-20">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="eyebrow" data-reveal>
                  Comparativas destacadas con fotografía real
                </span>
                <SplitHeading
                  text="Guías visuales de terrarios y"
                  accent={{ text: "equipamiento top", className: "text-[#15803d]" }}
                  className="section-title mt-3"
                />
              </div>
              <Link href="/resenas/" className="btn btn-ghost self-start text-sm md:self-auto">
                Ver todas las comparativas →
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visualGallery.slice(0, 12).map((art) => (
                <ArticleCard
                  key={art.path}
                  article={art}
                  categoryName={catNameBySlug.get(art.category)}
                  showImage={true}
                />
              ))}
            </div>

            {visualGallery.length > 12 && (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {visualGallery.slice(12, 20).map((art) => (
                  <ArticleCard
                    key={art.path}
                    article={art}
                    categoryName={catNameBySlug.get(art.category)}
                    showImage={true}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4. Comparador Interactivo de Biomas (Adaptación DayNightSlider de prunex1.com) */}
        <section className="bg-[#eef7f1] py-20">
          <div className="wrap">
            <div className="mb-8 max-w-2xl">
              <span className="eyebrow" data-reveal>
                Ingeniería climática comparada
              </span>
              <SplitHeading
                text="Desértico vs Tropical:"
                accent={{ text: "cada grado importa", className: "text-[#c25e36]" }}
                className="section-title mt-3"
              />
            </div>
            <BiomeSlider />
          </div>
        </section>

        {/* 5. Órbita Interactiva de Equipamiento Esencial (Adaptación IngredientOrbit de prunex1.com) */}
        <section className="wrap py-20">
          <HabitatOrbit />
        </section>

        {/* 6. Contadores Técnicos Oscuros */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#06281c] via-[#071611] to-[#2a180d] py-20 text-white">
          <div className="hero-grid opacity-50" />
          <div className="wrap relative">
            <div className="mb-10 max-w-2xl">
              <span className="eyebrow !text-[#bef264]">Base de conocimiento herpetológica</span>
              <h2 className="section-title mt-3 text-white">
                Datos reales, <span className="text-gradient">cero contenido de relleno</span>
              </h2>
              <p className="mt-3 text-white/75">
                Cada guía se estructura con rangos verificables de temperatura, humedad relativa,
                índice UV y dimensiones mínimas adultas para especies en cautiverio.
              </p>
            </div>
            <HabitatCounters
              publishedTotal={published.length}
              transactionalTotal={transactionalCount}
              informationalTotal={informationalCount}
              hubsCount={categories.length}
            />
          </div>
        </section>

        {/* 7. Bento Grid de los 11 Silo Hubs */}
        <section className="bg-gradient-to-b from-white to-[#eef7f1] py-20">
          <div className="wrap">
            <div className="mb-10 max-w-2xl">
              <span className="eyebrow" data-reveal>
                Arquitectura de conocimiento
              </span>
              <SplitHeading
                text="Explora los 11 hubs"
                accent={{ text: "por especialidad", className: "text-[#15803d]" }}
                className="section-title mt-3"
              />
            </div>

            <div className="grid auto-rows-[minmax(185px,auto)] gap-5 md:grid-cols-2 lg:grid-cols-4">
              {categories.map((c, idx) => {
                const count = getPublishedByCategory(c.slug).length;
                const big = idx === 0;
                const wide = idx === 1 || idx === 3;
                return (
                  <Link
                    key={c.slug}
                    href={`/${c.slug}/`}
                    className={`card spot group flex flex-col p-6 ${
                      big
                        ? "spot-dark border-transparent bg-gradient-to-br from-[#0e241d] via-[#15803d] to-[#0f5f2e] text-white md:col-span-2 lg:row-span-2"
                        : ""
                    } ${wide ? "lg:col-span-2" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`grid h-12 w-12 place-items-center rounded-2xl text-2xl ${
                          big ? "bg-white/15" : "bg-[#eef7f1]"
                        }`}
                        aria-hidden
                      >
                        {CAT_ICONS[c.icon] || "🦎"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                          big ? "bg-[#84cc16] text-[#162b05]" : "bg-[#eef7f1] text-[#0f5f2e]"
                        }`}
                      >
                        {count} guías
                      </span>
                    </div>
                    <h3 className={`mt-4 font-display font-extrabold ${big ? "text-3xl" : "text-xl"}`}>
                      {c.name}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${big ? "text-white/80" : "text-[var(--muted)]"}`}>
                      {c.short}
                    </p>
                    <span className={`mt-auto pt-4 text-xs font-extrabold ${big ? "text-[#bef264]" : "text-[#15803d]"}`}>
                      Abrir hub →
                    </span>
                  </Link>
                );
              })}
            </div>

            {recent.length > 0 && (
              <div className="mt-16">
                <h2 className="font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
                  Guías técnicas más consultadas
                </h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {recent.map((a) => (
                    <ArticleCard key={a.path} article={a} categoryName={catNameBySlug.get(a.category)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 8. FAQs + CTA Asesor IA */}
        <section className="wrap py-20">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <span className="eyebrow">Preguntas frecuentes</span>
              <h2 className="section-title mt-3 text-[#0e241d]">Respuestas directas</h2>
              <p className="mt-4 text-[var(--muted)]">
                ¿Necesitas ayuda para calcular la potencia de tu foco, elegir el tubo UVB T5 o montar un
                terrario bioactivo paso a paso? Consulta al Asesor IA de ReptilHabitat.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <OpenChatButton label="Consultar al Asesor IA" className="btn btn-primary text-sm" />
                <Link href="/sobre-nosotros/" className="btn btn-ghost text-sm">
                  Metodología editorial
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((f) => (
                <details key={f.q} className="card card-static group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold text-[#0e241d]">
                    {f.q}
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eef7f1] text-[#15803d] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ClientEffects />
    </>
  );
}
