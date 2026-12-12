import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ReadingProgress from "@/components/ReadingProgress";
import ClientEffects from "@/components/ClientEffects";
import ArticleCard from "@/components/ArticleCard";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import OpenChatButton from "@/components/OpenChatButton";
import {
  formatDateEs,
  type ArticleDoc,
  type ArticleIndexEntry,
  type Category,
} from "@/lib/content";
import { AUTHOR_NAME, AUTHOR_ROLE, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/site";

export default function ArticleLayout({
  article,
  category,
  related,
  published,
}: {
  article: ArticleDoc;
  category: Category;
  related: ArticleIndexEntry[];
  published: boolean;
}) {
  const url = `${SITE_URL}${article.path}`;
  const toc = article.toc || [];
  const hasImage = Boolean(article.image?.src);
  const isTransactional = article.type === "transactional";
  const products = article.products || [];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.metaDescription,
      ...(hasImage && article.image ? { image: `${SITE_URL}${article.image.src}` } : {}),
      inLanguage: "es",
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: { "@id": `${SITE_URL}/#author` },
      publisher: { "@id": `${SITE_URL}/#org` },
      mainEntityOfPage: url,
      articleSection: category.name,
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  if (isTransactional && products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      name: article.title,
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <main className="pt-[68px]">
        {/* Hero Header — Clean Dual Variant (With Image vs Typographic Editorial) */}
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-[#eef7f1] via-white to-white">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#c25e36]/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-36 top-20 h-80 w-80 rounded-full bg-[#15803d]/10 blur-3xl" />

          <div className="wrap relative pb-10 pt-8">
            <Breadcrumbs
              items={[
                { name: category.name, href: `/${category.slug}/` },
                { name: article.title, href: article.path },
              ]}
            />

            {!published && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                Artículo programado en bóveda editorial para publicación automática el {formatDateEs(article.releaseAt)} (`noindex, follow` hasta esa fecha).
              </div>
            )}

            <div className={`mt-6 grid items-center gap-10 ${hasImage ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
              <div className={hasImage ? "" : "max-w-4xl"}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link href={`/${category.slug}/`} className="eyebrow hover:underline">
                    {category.name}
                  </Link>
                  <span className="rounded-full border border-[var(--line)] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0f5f2e]">
                    {isTransactional ? "Comparativa y Guía de Compra" : "Guía Técnica Herpetológica"}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.06] text-[#0e241d] sm:text-5xl">
                  {article.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--muted)]">
                  <span>
                    Revisado por{" "}
                    <Link href="/sobre-nosotros/" className="font-semibold text-[#0e241d] hover:text-[#15803d]">
                      {AUTHOR_NAME}
                    </Link>
                  </span>
                  <span aria-hidden>·</span>
                  <time dateTime={article.dateModified}>Actualizado el {formatDateEs(article.dateModified)}</time>
                  <span aria-hidden>·</span>
                  <span>{article.readingMinutes} min de lectura</span>
                </div>

                {/* Caja de Veredicto / Respuesta Directa (Featured Snippet + Retención) */}
                <div className="mt-6 rounded-2xl border-l-4 border-[#84cc16] bg-white p-5 shadow-[0_12px_36px_-24px_rgba(14,36,29,0.4)]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803d]">
                    {isTransactional ? "Veredicto rápido de compra" : "Respuesta directa"}
                  </p>
                  <p className="mt-1.5 text-[1.02rem] leading-relaxed text-[#0e241d]">
                    {article.quickAnswer}
                  </p>
                  {article.keyPoints && article.keyPoints.length > 0 && (
                    <ul className="mt-3 grid gap-1.5 border-t border-[var(--line)] pt-3 text-sm text-[#355246]">
                      {article.keyPoints.map((kp) => (
                        <li key={kp} className="flex items-start gap-2">
                          <span className="font-extrabold text-[#15803d]">✓</span>
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {hasImage && article.image && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-[var(--line)] bg-[#0e241d] shadow-2xl">
                  <Image
                    src={article.image.src}
                    alt={article.image.alt || article.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content Grid + Sticky Sidebar */}
        <div className="wrap grid grid-cols-1 gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_310px]">
          <article className="min-w-0">
            {/* Mobile TOC */}
            {toc.length > 1 && (
              <details className="toc mb-7 rounded-2xl border border-[var(--line)] bg-[#f8fcfa] p-4 text-sm lg:hidden">
                <summary className="cursor-pointer font-display font-bold text-[#0e241d]">
                  Tabla de contenidos ({toc.length} secciones)
                </summary>
                <ol className="mt-3 space-y-2">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`}>{h.text}</a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            {/* Top Comparison Table for Transactional Articles */}
            {article.comparison && article.comparison.rows.length > 0 && (
              <section className="mb-8">
                <h2 className="font-display text-2xl font-extrabold text-[#0e241d]">
                  Tabla comparativa rápida
                </h2>
                <div className="rh-table-outer">
                  <p className="rh-table-hint" aria-hidden="true">Desliza la tabla →</p>
                  <div className="rh-table-wrap">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-[#eef7f1] text-left font-display text-[#0e241d]">
                          {article.comparison.columns.map((col) => (
                            <th key={col} className="px-4 py-3 font-bold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {article.comparison.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-t border-[var(--line)]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top ${cIdx === 0 ? "font-bold text-[#0e241d]" : "text-[#355246]"}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* Contextual Inline Amazon Card */}
            {products.length > 0 && (
              <AmazonAffiliateBox variant="inline" products={products} />
            )}

            {/* Main Editorial Body */}
            <div
              className="prose-rh"
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            {/* Full Amazon Product Showcase (4-6 products on transactional, 3 on informational) */}
            {products.length > 0 && (
              <AmazonAffiliateBox
                variant="showcase"
                sectionTitle={
                  isTransactional
                    ? "Análisis y enlaces directos en Amazon"
                    : "Equipamiento recomendado para este hábitat"
                }
                products={products}
              />
            )}

            {/* Expandable FAQs */}
            {article.faqs && article.faqs.length > 0 && (
              <section className="mt-12" aria-labelledby="faq">
                <h2 id="faq" className="font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
                  Preguntas frecuentes
                </h2>
                <div className="mt-5 space-y-3">
                  {article.faqs.map((f) => (
                    <details key={f.q} className="card card-static group p-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-[#0e241d] sm:text-lg">
                        {f.q}
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eef7f1] text-[#15803d] transition group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                        {f.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Author & Affiliate Transparency Box */}
            <section className="mt-12 flex flex-col gap-4 rounded-3xl border border-[var(--line)] bg-[#f8fcfa] p-6 sm:flex-row">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#15803d] to-[#0e241d] font-display text-lg font-extrabold text-[#bef264]">
                CL
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803d]">
                  Revisión editorial y transparencia E-E-A-T
                </p>
                <p className="mt-0.5 font-display text-base font-extrabold text-[#0e241d]">
                  {LEGAL_OWNER} — {AUTHOR_ROLE} ({LEGAL_LOCATION})
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  Cada ficha técnica se contrasta con rangos herpetológicos de temperatura, humedad y radiación UVB
                  (Zonas de Ferguson) y especificaciones de fabricantes. Algunos enlaces dirigen a Amazon.es y Amazon.com
                  bajo el programa de afiliados, sin coste adicional para ti.{" "}
                  <Link href="/sobre-nosotros/" className="font-semibold text-[#15803d] underline">
                    Metodología editorial
                  </Link>{" "}
                  ·{" "}
                  <Link href="/aviso-afiliados-amazon/" className="font-semibold text-[#15803d] underline">
                    Aviso de afiliados
                  </Link>
                </p>
              </div>
            </section>
          </article>

          {/* Sticky Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              {toc.length > 1 && (
                <nav className="toc rounded-2xl border border-[var(--line)] bg-white p-5 text-sm" aria-label="Tabla de contenidos">
                  <p className="mb-3 font-display font-extrabold text-[#0e241d]">En esta guía</p>
                  <ol className="space-y-2">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block leading-snug">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {products.length > 0 && (
                <AmazonAffiliateBox variant="sidebar" products={products} />
              )}

              <div className="rounded-2xl bg-gradient-to-br from-[#071611] to-[#123727] p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-[#bef264]">
                  Asesoría al instante
                </p>
                <p className="mt-1.5 font-display text-lg font-extrabold leading-snug">
                  ¿Dudas con tu especie o terrario?
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                  Pregunta por dimensiones exactas, UVB, termostato o sustrato a nuestro asesor IA en español.
                </p>
                <OpenChatButton
                  label="Abrir Asesor IA"
                  className="btn btn-lime mt-4 w-full py-2.5 text-xs"
                />
              </div>
            </div>
          </aside>
        </div>

        {/* Related Published Articles (Temporally Safe) */}
        {related.length > 0 && (
          <section className="border-t border-[var(--line)] bg-[#eef7f1] py-16">
            <div className="wrap">
              <h2 className="font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
                Guías relacionadas en {category.name}
              </h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {related.slice(0, 4).map((r) => (
                  <ArticleCard key={r.path} article={r} categoryName={category.name} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
