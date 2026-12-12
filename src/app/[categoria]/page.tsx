import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import ClientEffects from "@/components/ClientEffects";
import {
  getCategories,
  getCategory,
  getCategoryPageSlice,
} from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) return {};
  const url = `${SITE_URL}/${cat.slug}/`;
  return {
    title: `${cat.name}: Guías Técnicas y Comparativas`,
    description: cat.intro,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) notFound();

  const { items, total, totalPages, currentPage } = getCategoryPageSlice(cat.slug, 1);
  const allCats = getCategories();

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${SITE_URL}/${cat.slug}/#collection`,
          url: `${SITE_URL}/${cat.slug}/`,
          name: cat.name,
          description: cat.intro,
          inLanguage: "es",
        }}
      />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#eef7f1] to-white py-12">
          <div className="wrap">
            <Breadcrumbs items={[{ name: cat.name, href: `/${cat.slug}/` }]} />
            <span className="eyebrow mt-5">Hub temático · {total} guías activas</span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0e241d] sm:text-5xl">
              {cat.name}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              {cat.intro}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {allCats.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${c.slug}/`}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    c.slug === cat.slug
                      ? "border-[#15803d] bg-[#15803d] text-white"
                      : "border-[var(--line)] bg-white text-[#4b6359] hover:border-[#15803d]"
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap py-12">
          {items.length === 0 ? (
            <p className="text-[var(--muted)]">
              Próximamente nuevas guías publicadas en {cat.name}.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((art) => (
                <ArticleCard key={art.path} article={art} categoryName={cat.name} />
              ))}
            </div>
          )}

          <Pagination
            basePath={`/${cat.slug}/`}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
