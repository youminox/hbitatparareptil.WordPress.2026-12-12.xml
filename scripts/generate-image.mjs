#!/usr/bin/env node
/**
 * Image Generation Pipeline with HARD CAP = 20 images (reptilhabitat.net)
 * - Only items in data/seo-plan.json with requiresImage === true
 * - Calls Supabase Edge Function reptilhabitat-images (gpt-image-2.5-flare, quality: "low", output_format: "webp")
 * - Local + remote hard safety lock: NEVER generates more than 20 images
 * - Compresses with sharp to 1200x675 .webp < 95 KB in public/img/articulos/{slug}.webp
 * - Logs prompts and visual signatures in data/used-image-prompts.json
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/reptilhabitat-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const envFile = path.join(ROOT, ".env.local");
const env = fs.existsSync(envFile)
  ? Object.fromEntries(
      fs
        .readFileSync(envFile, "utf8")
        .split("\n")
        .filter((l) => l.includes("="))
        .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
    )
  : {};

const TOKEN = process.env.RH_IMG_TOKEN || env.RH_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta RH_IMG_TOKEN en .env.local");

const log = fs.existsSync(LOG_PATH)
  ? JSON.parse(fs.readFileSync(LOG_PATH, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };

const saveLog = () => fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const flagged = plan.filter((i) => i.requiresImage === true);
if (flagged.length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca ${flagged.length} imágenes, excediendo el tope de ${MAX_TOTAL_IMAGES}`);
}

const SETTINGS = [
  "a bright minimalist living room sideboard with natural morning window light",
  "a dedicated herpetology studio shelf with clean oak cabinetry",
  "a sunlit botanical conservatory corner with indoor ferns nearby",
  "a calm modern study desk beside a matte charcoal wall",
  "a natural stone counter in a well-lit European apartment",
  "a custom reptile room rack with warm ambient indirect lighting",
  "a bright Scandinavian-style room with warm birch wood tones",
  "a spacious home office next to potted monstera plants",
  "a clean dark-slate display pedestal in soft daylight",
  "a cozy modern lounge corner with soft diffused afternoon sun",
  "a neat breeder workshop bench with precision digital meters nearby",
  "a bright sunroom with soft overcast natural light",
  "an architectural concrete shelf in a contemporary home",
  "a warm terracotta-accented interior with natural linen curtains",
  "a minimalist white gallery cabinet with soft side shadows",
  "a lush indoor plant wall backdrop in warm golden hour",
  "a tidy apartment alcove with warm recessed ceiling lighting",
  "a clean walnut wooden stand in crisp morning light",
  "a serene modern loft with soft natural cross-lighting",
  "a bright natural-wood credenza in a sunlit Spanish apartment",
];

const LIGHT = [
  "soft morning daylight",
  "warm golden-hour side light",
  "crisp overcast diffused daylight",
  "natural window illumination with gentle shadows",
  "balanced studio daylight",
];

const ANGLES = [
  "eye-level three-quarter view showing interior depth",
  "slight 30-degree front angle highlighting the enclosure craftsmanship",
  "close-up editorial view focusing on substrate, lighting and hardscape",
  "clean front-facing architectural composition",
  "slightly elevated three-quarter perspective showing ventilation top and interior",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSettings = new Set(log.images.map((i) => i.setting));
  const usedSigs = new Set(log.images.map((i) => i.signature));
  let h = hash(item.slug);
  for (let k = 0; k < 200; k++, h++) {
    const setting = SETTINGS[h % SETTINGS.length];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLES[(h >>> 5) % ANGLES.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      `a realistic glass and PVC reptile terrarium equipped for ${item.primaryKeyword}`;
    const prompt = `Editorial photograph of ${subject}, placed on ${setting}, ${angle}, ${light}`;
    const alt = item.imageAltBase || `${item.suggestedTitle} — hábitat realista para reptiles`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compressWebp(buf) {
  for (const q of [72, 64, 56, 48, 42, 36]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 38 }).toBuffer();
}

async function generateOne(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    console.log(`✓ ya existe ${item.slug}.webp (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
    return;
  }
  const existingFiles = fs.existsSync(OUT_DIR)
    ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length
    : 0;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || existingFiles >= MAX_TOTAL_IMAGES) {
    throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra.`);
  }
  if (!item.requiresImage) {
    throw new Error(`${item.slug} no tiene requiresImage: true`);
  }

  const p = buildPrompt(item);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rh-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt: p.prompt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.b64) {
    throw new Error(`API error (${res.status}): ${data.error || "respuesta inválida"}`);
  }

  log.apiCalls++;
  const out = await compressWebp(Buffer.from(data.b64, "base64"));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(dest, out);
  const meta = await sharp(out).metadata();
  log.images.push({
    slug: item.slug,
    category: item.category,
    ...p,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    bytes: out.length,
    width: meta.width,
    height: meta.height,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`✓ ${item.slug}.webp · ${(out.length / 1024).toFixed(1)} KB · ${log.apiCalls}/${MAX_TOTAL_IMAGES}`);
}

const slugIdx = process.argv.indexOf("--slug");
const targets =
  slugIdx > -1
    ? plan.filter((i) => i.slug === process.argv[slugIdx + 1])
    : process.argv.includes("--all")
      ? flagged
      : [];

if (targets.length === 0) {
  console.log("Uso: node scripts/generate-image.mjs --slug <slug> | --all");
  process.exit(1);
}

for (const t of targets) {
  try {
    await generateOne(t);
  } catch (err) {
    console.error(`✗ ${t.slug}:`, err.message);
    if (/TOPE|billing|quota|unauthorized|model|not found/i.test(err.message)) {
      process.exit(1);
    }
  }
}
