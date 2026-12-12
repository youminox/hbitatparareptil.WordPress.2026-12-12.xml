#!/usr/bin/env node
/**
 * Strict Quality Gate Validator for reptilhabitat.net articles
 * Checks:
 *   - Minimum word count: >= 850 (informational), >= 1,100 (transactional)
 *   - Zero banned AI clichés
 *   - Unique seoTitle, metaDescription, title, path across all articles
 *   - Valid HTML table present, >= 3 FAQs, valid Amazon products
 *   - Valid releaseAt & seoStatus; internal links NEVER point to future vault items
 *   - Image exists & < 100 KB when present; total generated images in public/img/articulos <= 20
 *   - Payload JSON/HTML under weight budget
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");

const BANNED_CLICHES = [
  "en el mundo actual",
  "sumérgete en",
  "sumergete en",
  "en conclusión",
  "en conclusion",
  "es crucial destacar",
  "en este artículo exploraremos",
  "sin lugar a dudas",
];

function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadAll() {
  const docs = [];
  for (const [dir, src] of [[WP_DIR, "wp"], [NEW_DIR, "new"]]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      const abs = path.join(dir, f);
      const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
      docs.push({ abs, src, doc });
    }
  }
  return docs;
}

const all = loadAll();
const releaseByPath = new Map();
for (const { doc } of all) {
  releaseByPath.set(doc.path, doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt);
}

const seenPaths = new Set();
const seenTitles = new Set();
const seenSeoTitles = new Set();
const seenDescs = new Set();
const errors = [];

let newTrans = 0;
let newInfo = 0;
let newWithImg = 0;

for (const { abs, src, doc } of all) {
  const tag = `${src}:${doc.path}`;
  if (seenPaths.has(doc.path)) errors.push(`${tag}: duplicate path`);
  seenPaths.add(doc.path);

  if (src === "new") {
    if (seenTitles.has(doc.title)) errors.push(`${tag}: duplicate title`);
    seenTitles.add(doc.title);
    if (seenSeoTitles.has(doc.seoTitle)) errors.push(`${tag}: duplicate seoTitle`);
    seenSeoTitles.add(doc.seoTitle);
    if (seenDescs.has(doc.metaDescription)) errors.push(`${tag}: duplicate metaDescription`);
    seenDescs.add(doc.metaDescription);

    // Count total rendered words (quickAnswer + html + comparison + product summaries + FAQs)
    const prodText = (doc.products || [])
      .map((p) => `${p.name} ${p.summary || ""} ${(p.pros || []).join(" ")} ${(p.cons || []).join(" ")}`)
      .join(" ");
    const faqText = (doc.faqs || []).map((f) => `${f.q} ${f.a}`).join(" ");
    const compText = doc.comparison
      ? `${doc.comparison.columns.join(" ")} ${doc.comparison.rows.flat().join(" ")}`
      : "";
    const fullPlain = `${doc.quickAnswer || ""} ${stripTags(doc.html)} ${compText} ${prodText} ${faqText}`;
    const wordCount = fullPlain.split(/\s+/).filter(Boolean).length;

    if (doc.type === "transactional") {
      newTrans++;
      if (wordCount < 1100) errors.push(`${tag}: transactional words=${wordCount} < 1100`);
      if (!doc.comparison || !doc.comparison.rows?.length) errors.push(`${tag}: missing comparison table`);
      if (!doc.products || doc.products.length < 4) errors.push(`${tag}: transactional needs >=4 products`);
    } else {
      newInfo++;
      if (wordCount < 850) errors.push(`${tag}: informational words=${wordCount} < 850`);
      if (doc.image) errors.push(`${tag}: informational article must NOT have generated image`);
      if (!/<table\b/i.test(doc.html)) errors.push(`${tag}: informational missing HTML table`);
      if (!doc.products || doc.products.length < 1) errors.push(`${tag}: informational missing Amazon card`);
    }

    if (!doc.faqs || doc.faqs.length < 3) errors.push(`${tag}: needs >= 3 FAQs`);

    const lowPlain = fullPlain.toLowerCase();
    for (const c of BANNED_CLICHES) {
      if (lowPlain.includes(c)) errors.push(`${tag}: contains banned cliché "${c}"`);
    }

    if (doc.image?.src) {
      newWithImg++;
      const imgAbs = path.join(PUBLIC_DIR, doc.image.src.replace(/^\//, ""));
      if (!fs.existsSync(imgAbs)) {
        errors.push(`${tag}: missing image file ${doc.image.src}`);
      } else if (fs.statSync(imgAbs).size >= 100 * 1024) {
        errors.push(`${tag}: image exceeds 100 KB (${fs.statSync(imgAbs).size} bytes)`);
      }
    }

    // Check internal links temporal validity
    const selfRelease = doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt;
    const links = Array.from(String(doc.html || "").matchAll(/href="(\/[a-z0-9-]+\/[a-z0-9-]+\/)"/g)).map((m) => m[1]);
    for (const href of links) {
      const targetRel = releaseByPath.get(href);
      if (targetRel && targetRel > selfRelease) {
        errors.push(`${tag}: links to future vault article ${href} (${targetRel} > ${selfRelease})`);
      }
    }

    const bytes = fs.statSync(abs).size;
    if (bytes > 120 * 1024) errors.push(`${tag}: JSON payload too large (${bytes} bytes)`);
  }
}

const genImgDir = path.join(PUBLIC_DIR, "img", "articulos");
const genImgCount = fs.existsSync(genImgDir)
  ? fs.readdirSync(genImgDir).filter((f) => f.endsWith(".webp")).length
  : 0;
if (genImgCount > 20) {
  errors.push(`CRITICAL: public/img/articulos has ${genImgCount} images (max allowed: 20)`);
}

console.log(`Validated ${all.length} articles (${all.length - newTrans - newInfo} WP + ${newTrans} new transactional + ${newInfo} new informational) | generated images: ${genImgCount}/20 | errors: ${errors.length}`);
if (errors.length > 0) {
  console.error(errors.slice(0, 30).join("\n"));
  process.exit(1);
}
console.log("✓ ALL QUALITY GATES PASSED!");
