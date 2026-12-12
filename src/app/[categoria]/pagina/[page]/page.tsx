import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import ClientEffects from "@/components/ClientEffects";
import {
  getCategories,
  getCategory,
  getCategoryPageCount,
  getCategoryPageSlice,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  const params: { categoria: string; page: string }[] = [];
  for (const c of getCategories()) {
    const pages = getCategoryPageCount(c.slug);
    for (let p = 2; p <= pages; p++) {
      params.push({ categoria: c.slug, page: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}): Promise<Metadata> {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const pageNum = parseInt(page, 10);
  if (!cat || Number.isNaN(pageNum) || pageNum < 2) return {};
  return {
    title: `${cat.name} — Página ${pageNum}`,
    description: `${cat.intro} Archivo paginado (página ${pageNum}).`,
    alternates: { canonical: `${SITE_URL}/${cat.slug}/pagina/${pageNum}/` },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}) {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  if (!cat) notFound();

  const pageNum = parseInt(page, 10);
  if (Number.isNaN(pageNum) || pageNum < 1) notFound();
  if (pageNum === 1) redirect(`/${cat.slug}/`);

  const { items, total, totalPages, currentPage } = getCategoryPageSlice(cat.slug, pageNum);
  if (pageNum > totalPages) notFound();

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#eef7f1] to-white py-10">
          <div className="wrap">
            <Breadcrumbs
              items={[
                { name: cat.name, href: `/${cat.slug}/` },
                { name: `Página ${currentPage}`, href: `/${cat.slug}/pagina/${currentPage}/` },
              ]}
            />
            <span className="eyebrow mt-4">
              {cat.name} · Página {currentPage} de {totalPages} ({total} guías)
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0e241d] sm:text-4xl">
              {cat.name} — Archivo página {currentPage}
            </h1>
          </div>
        </section>

        <section className="wrap py-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((art) => (
              <ArticleCard key={art.path} article={art} categoryName={cat.name} />
            ))}
          </div>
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
