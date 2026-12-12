#!/usr/bin/env node
/**
 * Builds lightweight server-only data/articles-index.json and data/related.json
 * from all JSON articles in content/wp/ and content/new/.
 * Ensures:
 *   - Every entry carries seoStatus ("indexed" | "vault") & releaseAt ("YYYY-MM-DD")
 *   - Related map only links to articles whose releaseAt <= source.releaseAt
 *   - Image paths are verified to exist on disk under public/
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");

function loadDir(dir, sourceLabel) {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const list = [];
  for (const f of files) {
    const abs = path.join(dir, f);
    const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
    let image = doc.image || null;
    if (image?.src) {
      const rel = image.src.replace(/^\//, "");
      if (!fs.existsSync(path.join(PUBLIC_DIR, rel))) {
        image = null;
      }
    }
    list.push({
      path: doc.path,
      slug: doc.slug,
      category: doc.category,
      source: doc.source || sourceLabel,
      type: doc.type || "informational",
      seoStatus: doc.seoStatus || "indexed",
      releaseAt: doc.releaseAt || "2026-12-12",
      requiresImage: Boolean(doc.requiresImage),
      title: doc.title,
      seoTitle: doc.seoTitle || doc.title,
      excerpt: (doc.quickAnswer || doc.metaDescription || "").slice(0, 180),
      image,
      datePublished: doc.datePublished || doc.releaseAt || "2026-12-12",
      dateModified: doc.dateModified || doc.releaseAt || "2026-12-12",
      words: doc.words || 0,
      readingMinutes: doc.readingMinutes || Math.max(4, Math.round((doc.words || 1000) / 210)),
      primaryKeyword: doc.primaryKeyword || doc.slug.replace(/-/g, " "),
      file: path.relative(ROOT, abs),
    });
  }
  return list;
}

const wpEntries = loadDir(WP_DIR, "wp");
const newEntries = loadDir(NEW_DIR, "new");
const all = [...wpEntries, ...newEntries];

// Check duplicate paths
const seenPaths = new Set();
for (const e of all) {
  if (seenPaths.has(e.path)) {
    throw new Error(`Duplicate article path detected in index: ${e.path}`);
  }
  seenPaths.add(e.path);
}

// Sort: WP & Day-1 indexed with images first, then by releaseAt asc, then slug
all.sort((a, b) => {
  if (a.releaseAt !== b.releaseAt) return a.releaseAt.localeCompare(b.releaseAt);
  if (Boolean(a.image) !== Boolean(b.image)) return a.image ? -1 : 1;
  return a.slug.localeCompare(b.slug);
});

// Build temporally-safe related articles map (target.releaseAt <= source.releaseAt)
const byCategory = new Map();
for (const e of all) {
  if (!byCategory.has(e.category)) byCategory.set(e.category, []);
  byCategory.get(e.category).push(e);
}

const related = {};
for (let i = 0; i < all.length; i++) {
  const src = all[i];
  const srcRelease = src.seoStatus === "indexed" ? "2026-12-12" : src.releaseAt;
  const pool = (byCategory.get(src.category) || []).filter((cand) => {
    if (cand.path === src.path) return false;
    const candRelease = cand.seoStatus === "indexed" ? "2026-12-12" : cand.releaseAt;
    return candRelease <= srcRelease;
  });

  // Deterministic rotation so every article gets incoming links (zero orphan pages)
  const picks = [];
  if (pool.length > 0) {
    const start = (i * 5) % pool.length;
    for (let k = 0; k < Math.min(6, pool.length); k++) {
      picks.push(pool[(start + k) % pool.length].path);
    }
  }
  related[src.path] = picks;
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(path.join(DATA_DIR, "articles-index.json"), JSON.stringify(all));
fs.writeFileSync(path.join(DATA_DIR, "related.json"), JSON.stringify(related));

const indexedCount = all.filter((a) => a.seoStatus === "indexed").length;
const vaultCount = all.filter((a) => a.seoStatus === "vault").length;
const withImg = all.filter((a) => Boolean(a.image)).length;
console.log(`Built index: ${all.length} total (${wpEntries.length} WP + ${newEntries.length} new) | indexed=${indexedCount}, vault=${vaultCount}, withImage=${withImg}`);
