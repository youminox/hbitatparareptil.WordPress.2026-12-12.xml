import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleDoc,
  getCategory,
  getPublishedArticles,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  // Pre-build currently published articles; scheduled vault articles render on-demand via ISR
  return getPublishedArticles().map((a) => ({
    categoria: a.category,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const article = getArticleDoc(categoria, slug);
  if (!article) return {};

  const published = isArticlePublished(article);
  const canonical = `${SITE_URL}${article.path}`;

  return {
    title: article.seoTitle || article.title,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.seoTitle || article.title,
      description: article.metaDescription,
      siteName: SITE_NAME,
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      ...(article.image ? { images: [{ url: `${SITE_URL}${article.image.src}`, width: 1200, height: 675, alt: article.image.alt }] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const cat = getCategory(categoria);
  const article = getArticleDoc(categoria, slug);
  if (!cat || !article) notFound();

  const published = isArticlePublished(article);
  const related = getRelatedArticles(article.path, cat.slug, 4);

  return (
    <ArticleLayout
      article={article}
      category={cat}
      related={related}
      published={published}
    />
  );
}
