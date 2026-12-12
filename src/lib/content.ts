import "server-only";
import fs from "node:fs";
import path from "node:path";
import { PER_PAGE } from "@/lib/site";

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro: string;
  order: number;
  color: "emerald" | "amber" | "terracotta" | "lime";
  icon: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  path: string;
  slug: string;
  category: string;
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  title: string;
  seoTitle: string;
  excerpt: string;
  image: ArticleImage | null;
  datePublished: string;
  dateModified: string;
  words: number;
  readingMinutes: number;
  primaryKeyword: string;
  file: string;
}

export interface ComparisonData {
  columns: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  query: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleDoc {
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  slug: string;
  category: string;
  path: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  datePublished: string;
  dateModified: string;
  image: ArticleImage | null;
  quickAnswer: string;
  keyPoints?: string[];
  comparison?: ComparisonData;
  products?: ArticleProduct[];
  html: string;
  toc?: { id: string; text: string }[];
  faqs?: ArticleFaq[];
  words: number;
  readingMinutes: number;
  indexable?: boolean;
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");

let categoriesCache: Category[] | null = null;
let indexCache: ArticleIndexEntry[] | null = null;
let relatedCache: Record<string, string[]> | null = null;
const docCache = new Map<string, ArticleDoc>();

function readJsonFile<T>(absPath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(absPath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Core ISR Vault gate (server-only, cost $0 on Vercel with revalidate = 86400).
 * - Day-1 "indexed" articles (100% approved WP + 20% initial wave new articles) are always published.
 * - "vault" articles unlock automatically once todayIso >= releaseAt
 *   unless VAULT_DRIP_DISABLED === "true" or todayIso < VAULT_PAUSE_UNTIL.
 */
export function isArticlePublished(
  article: { seoStatus?: string; releaseAt?: string },
  now: Date = new Date()
): boolean {
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const todayIso = getTodayIso(now);
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

export function verifyImage(img: ArticleImage | null | undefined): ArticleImage | null {
  if (!img || !img.src) return null;
  const rel = img.src.startsWith("/") ? img.src.slice(1) : img.src;
  const abs = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(abs)) return null;
  return {
    src: img.src.startsWith("/") ? img.src : `/${img.src}`,
    alt: img.alt || "",
    width: img.width || 1200,
    height: img.height || 675,
  };
}

export function getCategories(): Category[] {
  if (categoriesCache) return categoriesCache;
  const raw = readJsonFile<Category[]>(path.join(DATA_DIR, "categories.json"), []);
  categoriesCache = raw.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  return categoriesCache;
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllArticlesIndex(): ArticleIndexEntry[] {
  if (indexCache) return indexCache;
  const raw = readJsonFile<ArticleIndexEntry[]>(path.join(DATA_DIR, "articles-index.json"), []);
  indexCache = raw.map((item) => ({
    ...item,
    image: verifyImage(item.image),
  }));
  return indexCache;
}

export function getPublishedArticles(now: Date = new Date()): ArticleIndexEntry[] {
  return getAllArticlesIndex().filter((a) => isArticlePublished(a, now));
}

export function getPublishedByCategory(catSlug: string, now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter((a) => a.category === catSlug);
}

export function getCategoryPageCount(catSlug: string, now: Date = new Date()): number {
  const count = getPublishedByCategory(catSlug, now).length;
  return Math.max(1, Math.ceil(count / PER_PAGE));
}

export function getCategoryPageSlice(
  catSlug: string,
  page: number,
  now: Date = new Date()
): { items: ArticleIndexEntry[]; total: number; totalPages: number; currentPage: number } {
  const all = getPublishedByCategory(catSlug, now);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  return {
    items: all.slice(start, start + PER_PAGE),
    total,
    totalPages,
    currentPage,
  };
}

/**
 * Returns verified Day-1 transactional articles with generated photography (<100 KB .webp)
 * for the Home Featured Photo Gallery. Never returns empty/photo-less items.
 */
export function getFeaturedVisualArticles(limit = 20, now: Date = new Date()): ArticleIndexEntry[] {
  const published = getPublishedArticles(now);
  const generated = published.filter(
    (a) => a.source === "new" && a.type === "transactional" && a.requiresImage && Boolean(a.image)
  );
  if (generated.length >= limit) return generated.slice(0, limit);
  const seen = new Set(generated.map((a) => a.path));
  const fallbackWithImg = published.filter((a) => !seen.has(a.path) && Boolean(a.image));
  return [...generated, ...fallbackWithImg].slice(0, limit);
}

export function getHomeRecentArticles(limit = 9, now: Date = new Date()): ArticleIndexEntry[] {
  const published = getPublishedArticles(now);
  const picks: ArticleIndexEntry[] = [];
  const seen = new Set<string>();
  const cats = getCategories();
  // Round-robin pick from diverse categories so Home links deeply across all hubs
  let round = 0;
  while (picks.length < limit && round < 5) {
    for (const c of cats) {
      if (picks.length >= limit) break;
      const match = published.filter((a) => a.category === c.slug)[round];
      if (match && !seen.has(match.path)) {
        seen.add(match.path);
        picks.push(match);
      }
    }
    round++;
  }
  return picks;
}

export function getRelatedMap(): Record<string, string[]> {
  if (relatedCache) return relatedCache;
  relatedCache = readJsonFile<Record<string, string[]>>(path.join(DATA_DIR, "related.json"), {});
  return relatedCache;
}

/**
 * Strictly returns ONLY currently published articles (never links to future vault items).
 */
export function getRelatedArticles(
  articlePath: string,
  category: string,
  limit = 4,
  now: Date = new Date()
): ArticleIndexEntry[] {
  const published = getPublishedArticles(now);
  const byPath = new Map(published.map((a) => [a.path, a]));
  const relMap = getRelatedMap();
  const targets = relMap[articlePath] || [];
  const results: ArticleIndexEntry[] = [];
  const seen = new Set<string>([articlePath]);

  for (const t of targets) {
    const entry = byPath.get(t);
    if (entry && !seen.has(entry.path)) {
      seen.add(entry.path);
      results.push(entry);
      if (results.length >= limit) return results;
    }
  }

  for (const entry of published) {
    if (entry.category === category && !seen.has(entry.path)) {
      seen.add(entry.path);
      results.push(entry);
      if (results.length >= limit) return results;
    }
  }

  return results;
}

export function sanitizeArticleHtml(rawHtml: string): string {
  let h = (rawHtml || "")
    .replace(/<pre>\s*<\/pre>/gi, "")
    .replace(/<img\b[^>]*>/gi, (m) => {
      const srcMatch = m.match(/src=["']([^"']+)["']/i);
      const src = srcMatch?.[1] || "";
      if (!src || /^https?:\/\//i.test(src)) return "";
      const abs = path.join(PUBLIC_DIR, src.replace(/^\//, ""));
      return fs.existsSync(abs) ? m : "";
    })
    .replace(/(<figure[^>]*>[\s\S]*?<\/figure>)|(<table\b[\s\S]*?<\/table>)/gi, (match, fig, tbl) => {
      if (fig) return fig;
      return `<div class="rh-table-outer"><p class="rh-table-hint" aria-hidden="true">Desliza la tabla →</p><div class="rh-table-wrap">${tbl}</div></div>`;
    })
    .replace(/href="https?:\/\/reptilhabitat\.net(\/[^"]*)"/gi, 'href="$1"');
  return h.trim();
}

export function getArticleDoc(categoria: string, slug: string): ArticleDoc | null {
  const key = `${categoria}/${slug}`;
  const cached = docCache.get(key);
  if (cached) return cached;

  const entry = getAllArticlesIndex().find((a) => a.category === categoria && a.slug === slug);
  if (!entry) return null;

  const absFile = path.join(ROOT, entry.file);
  if (!fs.existsSync(absFile)) return null;

  const doc = readJsonFile<ArticleDoc | null>(absFile, null);
  if (!doc) return null;

  const normalized: ArticleDoc = {
    ...doc,
    image: verifyImage(doc.image),
    html: sanitizeArticleHtml(doc.html),
    readingMinutes: entry.readingMinutes || Math.max(4, Math.round((doc.words || 1000) / 210)),
  };

  docCache.set(key, normalized);
  return normalized;
}

export function formatDateEs(iso?: string): string {
  if (!iso) return "12 de diciembre de 2026";
  const d = new Date(iso.includes("T") ? iso : `${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
