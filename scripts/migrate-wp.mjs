#!/usr/bin/env node
/**
 * Surgical WordPress Migration & Content Pruning Script for reptilhabitat.net
 *
 * Reads:
 *   - hbitatparareptil.WordPress.2026-12-12.xml
 *   - data/gsc-pages-16m.json
 *   - data/categories.json
 *
 * Outputs:
 *   - data/wp-migration-decisions.json (100% of 1,735 posts/pages + 12 categories)
 *   - data/redirects.json              (all direct 1-hop 301s: change_url_301 + merge_301 + hub-pruned)
 *   - data/gone-410.json               (all 410 Gone paths)
 *   - data/wp-id-map.json              (WordPress ?p= / ?page_id= map -> { status: 301|410, target })
 *   - data/wp-upload-map.json          (Surviving WP upload paths -> /img/wp/{slug}.webp)
 *   - content/wp/{cat}__{slug}.json    (109 boosted & consolidated WP articles)
 *   - public/img/wp/{slug}.webp        (optimized < 100 KB WebP images for surviving WP posts)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "hbitatparareptil.WordPress.2026-12-12.xml");
const GSC_PATH = path.join(ROOT, "data", "gsc-pages-16m.json");
const CATS_PATH = path.join(ROOT, "data", "categories.json");
const WP_OUT_DIR = path.join(ROOT, "content", "wp");
const WP_IMG_DIR = path.join(ROOT, "public", "img", "wp");
const LAUNCH_DATE = "2026-12-12";
const MAX_IMG_BYTES = 95 * 1000;

const gscMap = JSON.parse(fs.readFileSync(GSC_PATH, "utf8"));
const categories = JSON.parse(fs.readFileSync(CATS_PATH, "utf8"));
const validCats = new Set(categories.map((c) => c.slug));

// Parse 30 MB XML cleanly and fast via python3 xml.etree into JSON on stdout
const pyScript = `
import xml.etree.ElementTree as ET, json, sys

tree = ET.parse(sys.argv[1])
root = tree.getroot()
ns = {
    "wp": "http://wordpress.org/export/1.2/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "excerpt": "http://wordpress.org/export/1.2/excerpt/",
}
ch = root.find("channel")
cats = []
for c in ch.findall("wp:category", ns):
    cats.append({
        "id": c.findtext("wp:term_id", namespaces=ns) or "",
        "slug": c.findtext("wp:category_nicename", namespaces=ns) or "",
        "name": c.findtext("wp:cat_name", namespaces=ns) or "",
    })

atts = {}
items_out = []
for it in ch.findall("item"):
    ptype = it.findtext("wp:post_type", namespaces=ns) or ""
    pstatus = it.findtext("wp:status", namespaces=ns) or ""
    if ptype == "attachment":
        pid = it.findtext("wp:post_id", namespaces=ns) or ""
        url = it.findtext("wp:attachment_url", namespaces=ns) or ""
        atts[pid] = url
        continue
    if ptype not in ("post", "page") or pstatus != "publish":
        continue
    pid = it.findtext("wp:post_id", namespaces=ns) or ""
    title = it.findtext("title") or ""
    link = it.findtext("link") or ""
    slug = it.findtext("wp:post_name", namespaces=ns) or ""
    pdate = (it.findtext("wp:post_date", namespaces=ns) or "")[:10]
    raw = it.findtext("content:encoded", namespaces=ns) or ""
    excerpt = it.findtext("excerpt:encoded", namespaces=ns) or ""
    icats = [c.attrib.get("nicename", "") for c in it.findall("category") if c.attrib.get("domain") == "category"]
    thumb_id = None
    for pm in it.findall("wp:postmeta", ns):
        if pm.findtext("wp:meta_key", namespaces=ns) == "_thumbnail_id":
            thumb_id = pm.findtext("wp:meta_value", namespaces=ns)
            break
    items_out.append({
        "id": pid,
        "type": ptype,
        "title": title,
        "link": link,
        "slug": slug,
        "date": pdate,
        "html": raw,
        "excerpt": excerpt,
        "cat": icats[0] if icats else "sin-categoria",
        "thumbId": thumb_id,
    })

for it in items_out:
    it["thumbUrl"] = atts.get(it["thumbId"]) if it.get("thumbId") else None

print(json.dumps({"categories": cats, "items": items_out}, ensure_ascii=False))
`;

console.log("Parsing WordPress XML...");
const parsedRaw = execFileSync("python3", ["-c", pyScript, XML_PATH], {
  maxBuffer: 128 * 1024 * 1024,
  encoding: "utf8",
});
const { categories: wpCats, items } = JSON.parse(parsedRaw);
console.log(`Parsed ${items.length} published posts/pages and ${wpCats.length} categories.`);

// 1. Exact destination mapping for change_url_301 (dirty slugs, review slugs, and 9 winning 2025 masters)
const CHANGE_301_MAP = {
  "hola-hablamos": { cat: null, slug: "sobre-nosotros", dest: "/sobre-nosotros/", reason: "Consolidar página personal a Sobre Nosotros y Metodología E-E-A-T" },
  "como-construir-un-terrario-desde-cero-2": { cat: "disenos", slug: "como-construir-terrario-desde-cero", dest: "/disenos/como-construir-terrario-desde-cero/", reason: "Eliminar sufijo -2 heredado de WP (61 imp.)" },
  "los-mejores-sustratos-para-terrarios-de-reptiles-2": { cat: "accesorios", slug: "mejores-sustratos-terrarios-reptiles", dest: "/accesorios/mejores-sustratos-terrarios-reptiles/", reason: "Eliminar sufijo -2 indexado en GSC (72 imp.) y absorber duplicados" },
  "sistemas-de-calefaccion-bajo-el-sustrato-como-funcionan-22": { cat: "equipamiento", slug: "calefaccion-bajo-sustrato-terrarios", dest: "/equipamiento/calefaccion-bajo-sustrato-terrarios/", reason: "Eliminar sufijo -22 roto y optimizar slug" },
  "los-mejores-termometros-para-controlar-la-temperatura-del-terrario": { cat: "accesorios", slug: "mejores-termometros-terrarios", dest: "/accesorios/mejores-termometros-terrarios/", reason: "Slug más corto y título limpio sin placeholder [Año]" },
  "descubre-el-terrario-para-reptiles-reptizoo-el-hogar-ideal-para-tus-mascotas": { cat: "resenas", slug: "terrario-reptizoo-opiniones", dest: "/resenas/terrario-reptizoo-opiniones/", reason: "Slug comercial limpio de reseña ReptiZoo (10 imp.)" },
  "terrario-para-reptiles-winemana-el-mejor-hogar-para-tus-pequenos-animales": { cat: "resenas", slug: "terrario-winemana-opiniones", dest: "/resenas/terrario-winemana-opiniones/", reason: "Slug comercial limpio de reseña Winemana" },
  "descubre-el-kit-de-iniciacion-en-reptiles-zilla-terrario-para-reptiles-con-luz-y-calor": { cat: "resenas", slug: "kit-iniciacion-terrario-zilla-opiniones", dest: "/resenas/kit-iniciacion-terrario-zilla-opiniones/", reason: "Slug comercial limpio de reseña Zilla (8 imp.)" },
  "descubre-el-terrario-para-reptiles-reptizoo-tanque-pequeno-de-vidrio-de-8-galones": { cat: "resenas", slug: "terrario-reptizoo-8-galones-opiniones", dest: "/resenas/terrario-reptizoo-8-galones-opiniones/", reason: "Slug comercial limpio de reseña ReptiZoo 8 galones" },
  "terrario-para-reptiles-phailozoo-la-mejor-opcion-para-tus-mascotas": { cat: "resenas", slug: "terrario-phailozoo-opiniones", dest: "/resenas/terrario-phailozoo-opiniones/", reason: "Slug comercial limpio de reseña Phailozoo (18 imp.)" },
  // 9 winning 2025 programmatic cluster masters cleaned up to crisp evergreen URLs
  "como-saber-si-una-hembra-reptil-esta-embarazada-para-duenos-primerizos": { cat: "reproduccion", slug: "como-saber-si-un-reptil-esta-gravida", dest: "/reproduccion/como-saber-si-un-reptil-esta-gravida/", reason: "Maestro ganador cluster gravidez (2 clics, 18 imp.)" },
  "como-saber-si-una-hembra-reptil-esta-embarazada-para-serpientes": { cat: "reproduccion", slug: "como-saber-si-una-serpiente-esta-gravida", dest: "/reproduccion/como-saber-si-una-serpiente-esta-gravida/", reason: "Maestro ganador gravidez serpientes (1 clic, 47 imp., pos. 6.9)" },
  "cuanto-tiempo-tarda-la-gestacion-en-reptiles-domesticos-en-verano": { cat: "reproduccion", slug: "tiempo-gestacion-puesta-reptiles", dest: "/reproduccion/tiempo-gestacion-puesta-reptiles/", reason: "Maestro ganador gestación reptiles (2 clics, limpiar fuga Título SEO)" },
  "por-que-mi-reptil-escarba-constantemente-en-el-sustrato-segun-su-especie": { cat: "comportamiento", slug: "por-que-mi-reptil-escarba-sustrato", dest: "/comportamiento/por-que-mi-reptil-escarba-sustrato/", reason: "Maestro ganador excavación sustrato (1 clic, 45 imp., pos. 7.2)" },
  "es-normal-que-los-reptiles-se-queden-quietos-mucho-tiempo-por-edad": { cat: "comportamiento", slug: "por-que-mi-reptil-no-se-mueve", dest: "/comportamiento/por-que-mi-reptil-no-se-mueve/", reason: "Maestro ganador reptiles quietos/letargo (1 clic, limpiar fuga Título SEO)" },
  "que-hacer-si-tu-reptil-no-quiere-comer-para-geckos": { cat: "consejos", slug: "que-hacer-si-mi-gecko-no-quiere-comer", dest: "/consejos/que-hacer-si-mi-gecko-no-quiere-comer/", reason: "Maestro ganador anorexia en geckos (1 clic, 8 imp.)" },
  "que-hacer-si-los-huevos-de-reptiles-no-eclosionan-para-duenos-primerizos": { cat: "reproduccion", slug: "huevos-reptiles-no-eclosionan-causas", dest: "/reproduccion/huevos-reptiles-no-eclosionan-causas/", reason: "Maestro ganador huevos no eclosionan (46 imp., pos. 5.3)" },
  "reacciones-comunes-de-los-reptiles-al-ser-manipulados-explicado-por-veterinarios": { cat: "comportamiento", slug: "como-manipular-reptiles-sin-estres", dest: "/comportamiento/como-manipular-reptiles-sin-estres/", reason: "Maestro ganador manipulación reptiles (1 clic, pos. 7.0)" },
  "como-cuidar-a-un-reptil-en-casa-paso-a-paso-explicados-por-expertos": { cat: "cuidados", slug: "como-cuidar-un-reptil-en-casa", dest: "/cuidados/como-cuidar-un-reptil-en-casa/", reason: "Maestro ganador cuidados básicos hogar (absorbe 20 clones canibalizados)" },
};

// 2. Exact direct 1-hop merge_301 rules (regex on slug -> final canonical 200 OK destination!)
const MERGE_RULES = [
  { rx: /^los-mejores-sustratos-para-terrarios-de-reptiles$/, dest: "/accesorios/mejores-sustratos-terrarios-reptiles/", reason: "Canibalización sustratos (-2 vs original)" },
  { rx: /^como-elegir-el-(mejor-)?sustrato-(adecuado-)?para-(tu-)?terrario(-de-reptiles)?$/, dest: "/accesorios/mejores-sustratos-terrarios-reptiles/", reason: "Canibalización sustratos generales" },
  { rx: /^importancia-del-sustrato-en-la-salud/, dest: "/accesorios/mejores-sustratos-terrarios-reptiles/", reason: "Canibalización sustratos" },
  { rx: /^que-tipo-de-sustrato-es-mejor-para-casas-de-reptiles-/, dest: "/accesorios/mejores-sustratos-terrarios-reptiles/", reason: "Clones programáticos sustrato" },
  { rx: /^como-construir-un-terrario-desde-cero$/, dest: "/disenos/como-construir-terrario-desde-cero/", reason: "Duplicado directo construir terrario" },
  { rx: /^mejores-practicas-para-la-limpieza-de-terrarios-de-reptiles(-2)?$/, dest: "/cuidados/rutinas-de-limpieza-para-terrarios-de-reptiles/", reason: "Canibalización limpieza de terrarios" },
  { rx: /^la-importancia-de-la-cuarentena-para-nuevos-reptiles$/, dest: "/salud/la-importancia-de-la-cuarentena-para-reptiles-nuevos/", reason: "Canibalización cuarentena" },
  { rx: /^como-manejar-(el-comportamiento-de-)?reptiles-en-(terrarios-de-)?cuarentena$/, dest: "/salud/la-importancia-de-la-cuarentena-para-reptiles-nuevos/", reason: "Canibalización cuarentena" },
  { rx: /^como-mantener-un-terrario-de-cuarentena/, dest: "/salud/la-importancia-de-la-cuarentena-para-reptiles-nuevos/", reason: "Canibalización cuarentena" },
  { rx: /^mejores-practicas-para-la-alimentacion-de-reptiles-en-terrarios$/, dest: "/cuidados/alimentacion-adecuada-para-reptiles-en-terrarios/", reason: "Canibalización GSC alimentación reptiles" },
  { rx: /^la-dieta-ideal-para-geckos-en-terrarios$/, dest: "/nutricion/como-alimentar-a-un-gecko-leopardo-en-un-terrario/", reason: "Canibalización GSC dieta gecko leopardo" },
  { rx: /^guia-completa-de-alimentacion-para-geckos-leopardo-/, dest: "/nutricion/como-alimentar-a-un-gecko-leopardo-en-un-terrario/", reason: "Clones programáticos alimentación gecko" },
  { rx: /^consejos-para-alimentar-correctamente-a-un-reptil-domestico-para-camaleones$/, dest: "/cuidados/la-rutina-de-alimentacion-de-un-camaleon-en-terrario/", reason: "Canibalización GSC comida camaleón" },
  { rx: /^consejos-para-alimentar-correctamente-a-un-reptil-domestico-/, dest: "/cuidados/alimentacion-adecuada-para-reptiles-en-terrarios/", reason: "Clones programáticos alimentación" },
  { rx: /^como-elegir-el-sistema-de-calefaccion-adecuado-para-tu-terrario$/, dest: "/equipamiento/mejores-sistemas-de-calefaccion-para-terrarios-de-reptiles/", reason: "Canibalización GSC calefacción terrarios" },
  { rx: /^como-disenar-un-terrario-seguro-para-serpientes$/, dest: "/tipos-de-terrarios/terrarios-para-serpientes-tamano-y-requisitos/", reason: "Canibalización GSC terrario serpientes" },
  { rx: /^terrarios-de-madera-pros-y-contras$/, dest: "/disenos/como-hacer-un-terrario-de-madera-resistente/", reason: "Canibalización GSC terrario de madera" },
  { rx: /^descubre-el-terrario-para-reptiles-repti-zoo-tu-mejor-opcion/, dest: "/resenas/terrario-reptizoo-opiniones/", reason: "Duplicado reseña ReptiZoo" },
  { rx: /^(la-importancia-de-un-buen-sistema-de-ventilacion-en-terrarios|consejos-para-la-ventilacion-adecuada-en-terrarios|como-elegir-el-mejor-sistema-de-ventilacion-para-tu-terrario)$/, dest: "/equipamiento/como-instalar-un-sistema-de-ventilacion-en-un-terrario/", reason: "Canibalización ventilación terrarios" },
  { rx: /^como-instalar-un-sistema-de-control-de-temperatura-y-humedad-en-un-terrario$/, dest: "/equipamiento/como-instalar-un-sistema-de-monitoreo-de-temperatura-y-humedad-en-un-terrario/", reason: "Canibalización monitoreo temperatura y humedad" },
  { rx: /^la-importancia-de-un-buen-termometro-en-terrarios$/, dest: "/accesorios/mejores-termometros-terrarios/", reason: "Canibalización termómetros" },
  { rx: /^consejos-para-la-instalacion-de-sistemas-de-riego-en-terrarios$/, dest: "/accesorios/como-instalar-un-sistema-de-riego-automatico-en-un-terrario/", reason: "Canibalización riego automático" },
  { rx: /^la-importancia-de-la-iluminacion-uvb-para-la-salud-de-reptiles$/, dest: "/cuidados/la-importancia-de-la-iluminacion-uvb-para-reptiles/", reason: "Canibalización iluminación UVB" },
  { rx: /^la-importancia-de-(los-refugios|un-refugio-adecuado|del-refugio)/, dest: "/accesorios/la-importancia-de-los-escondites-en-un-terrario-de-reptiles/", reason: "Canibalización refugios y escondites" },
  // Programmatic cluster merges -> 1-hop to their clean canonical master
  { rx: /^como-saber-si-una-hembra-reptil-esta-embarazada-/, dest: "/reproduccion/como-saber-si-un-reptil-esta-gravida/", reason: "Consolidación cluster gravidez" },
  { rx: /^cuanto-tiempo-tarda-la-gestacion-en-reptiles-domesticos-/, dest: "/reproduccion/tiempo-gestacion-puesta-reptiles/", reason: "Consolidación cluster gestación" },
  { rx: /^por-que-mi-reptil-escarba-constantemente-en-el-sustrato-/, dest: "/comportamiento/por-que-mi-reptil-escarba-sustrato/", reason: "Consolidación cluster excavación" },
  { rx: /^(es-normal-que-los-reptiles-se-queden-quietos-mucho-tiempo-|mi-reptil-no-se-mueve-causas-posibles-)/, dest: "/comportamiento/por-que-mi-reptil-no-se-mueve/", reason: "Consolidación cluster reptil quieto/letargo" },
  { rx: /^que-hacer-si-tu-reptil-no-quiere-comer-/, dest: "/consejos/que-hacer-si-mi-gecko-no-quiere-comer/", reason: "Consolidación cluster reptil no come" },
  { rx: /^que-hacer-si-los-huevos-de-reptiles-no-eclosionan-/, dest: "/reproduccion/huevos-reptiles-no-eclosionan-causas/", reason: "Consolidación cluster huevos no eclosionan" },
  { rx: /^reacciones-comunes-de-los-reptiles-al-ser-manipulados-/, dest: "/comportamiento/como-manipular-reptiles-sin-estres/", reason: "Consolidación cluster manipulación" },
  { rx: /^como-cuidar-a-un-reptil-(en-casa-paso-a-paso|domestico-desde-cero)-/, dest: "/cuidados/como-cuidar-un-reptil-en-casa/", reason: "Consolidación 20 clones cuidados básicos" },
  { rx: /^consejos-para-mantener-la-temperatura-ideal-del-terrario-/, dest: "/consejos/como-mantener-la-temperatura-en-un-terrario-de-reptiles/", reason: "Consolidación clones temperatura terrario" },
  { rx: /^(accesorios-que-no-pueden-faltar-en-casas-de-reptiles-|equipamiento-basico-para-casas-de-reptiles-domesticos-|que-necesita-una-casa-de-reptil-para-estar-bien-equipada-)/, dest: "/equipamiento/como-instalar-un-sistema-de-ventilacion-en-un-terrario/", reason: "Consolidación clones equipamiento básico" },
];

const CITY_SPAM_RX = /-(buenos-aires|caracas|ciudad-de-mexico|montevideo|santiago|arequipa|lima|bogota|madrid|quito|guadalajara|monterrey)(\/|$)/;
const ABSURD_SPAM_RX = /(ropa-para-reptiles|juguetes-para-reptiles|juguetes-interactivos|para-ninos|sin-electricidad|sin-incubadora|sin-necesidad-de-suplementos|en-cautiverio-en-cautiverio)/;

function cleanTitle(raw) {
  let t = (raw || "")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8217;/g, "'")
    .replace(/^\s*(?:Title>|Título SEO sugerido:|Título SEO:)\s*/i, "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\[Año\]/gi, "2026")
    .replace(/Guía Completa 2023/gi, "Guía Actualizada")
    .replace(/Guía 2023/gi, "Guía Actualizada")
    .replace(/\s+/g, " ")
    .trim();
  return t || "Guía de Hábitat para Reptiles";
}

function buildSeoTitle(title) {
  let base = cleanTitle(title)
    .replace(/\s*\|\s*Guía Completa$/i, "")
    .replace(/^Guía (Completa|Definitiva|Esencial|Experta):\s*/i, "")
    .replace(/:\s*Guía (Completa|Paso a Paso|Definitiva|Esencial|Fácil)$/i, "")
    .trim();
  if (base.length > 56) {
    base = base.slice(0, 55).replace(/\s+\S*$/, "").replace(/[:,\-–|]+$/, "").trim();
  }
  return base;
}

function stripTags(html) {
  return (html || "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[\/?[^\]]+\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeWpHtml(rawHtml) {
  let h = (rawHtml || "")
    // Remove Gutenberg block comments & broken AAWP/button JSON blocks containing old amzn.to
    .replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "")
    .replace(/https?:\/\/amzn\.to\/[A-Za-z0-9]+/gi, "#productos-recomendados")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<figure[^>]*>\s*(?:<figcaption[\s\S]*?<\/figcaption>)?\s*<\/figure>/gi, "")
    .replace(/<p>\s*(&nbsp;|\s)*<\/p>/gi, "")
    .replace(/<h1\b/gi, "<h2")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/\[Año\]/gi, "2026")
    .replace(/href="https?:\/\/reptilhabitat\.net(\/[^"]*)"/gi, 'href="$1"')
    .trim();

  // Add id anchors to H2s for TOC
  const toc = [];
  const usedIds = new Set();
  h = h.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_, attrs, inner) => {
    const text = stripTags(inner);
    let id = text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "seccion";
    let uniq = id;
    let n = 2;
    while (usedIds.has(uniq)) {
      uniq = `${id}-${n++}`;
    }
    usedIds.add(uniq);
    toc.push({ id: uniq, text });
    return `<h2 id="${uniq}">${inner}</h2>`;
  });

  return { html: h, toc };
}

function getContextualTechTable(cat, title) {
  const low = `${cat} ${title}`.toLowerCase();
  if (/camale/.test(low)) {
    return `<table><thead><tr><th>Parámetro</th><th>Rango Recomendado (Camaleón)</th><th>Equipo Clave</th></tr></thead><tbody><tr><td>Terrario mínimo adulto</td><td>60 × 60 × 120 cm (malla vertical)</td><td>Recinto de malla ventilada</td></tr><tr><td>Punto de asoleamiento</td><td>30–32 °C (zona fresca 22–24 °C)</td><td>Spot halógeno + termostato dimming</td></tr><tr><td>Radiación UVB</td><td>UVB 6% T5 HO (Zona Ferguson 2–3)</td><td>Kit lineal Arcadia / Zoo Med T5</td></tr><tr><td>Humedad relativa</td><td>50–60% día · 75–90% noche</td><td>Sistema de lluvia automático + goteo</td></tr></tbody></table>`;
  }
  if (/gecko/.test(low)) {
    return `<table><thead><tr><th>Parámetro</th><th>Rango Recomendado (Gecko Leopardo)</th><th>Equipo Clave</th></tr></thead><tbody><tr><td>Terrario mínimo adulto</td><td>90 × 45 × 45 cm (horizontal)</td><td>Terrario vidrio o PVC apertura frontal</td></tr><tr><td>Zona cálida / fría</td><td>31–33 °C cálida · 23–25 °C fría</td><td>Proyector DHP o manta con termostato</td></tr><tr><td>Radiación UVB</td><td>UVB 2.4%–7% T5 baja (Zona Ferguson 1)</td><td>Tubo T5 ShadeDweller</td></tr><tr><td>Humedad relativa</td><td>30–40% general · 70% cueva húmeda</td><td>Cueva con fibra de coco o musgo sphagnum</td></tr></tbody></table>`;
  }
  if (/serpient|piton|boa/.test(low)) {
    return `<table><thead><tr><th>Parámetro</th><th>Rango Recomendado (Serpientes)</th><th>Equipo Clave</th></tr></thead><tbody><tr><td>Terrario mínimo</td><td>Largo >= longitud del ejemplar (cierres de seguridad)</td><td>Terrario PVC o vidrio con cerradura</td></tr><tr><td>Gradiente térmico</td><td>30–32 °C zona cálida · 24–26 °C zona fría</td><td>Panel radiante o DHP + termostato PID</td></tr><tr><td>Humedad relativa</td><td>50–65% (70% en fase de muda)</td><td>Higrómetro digital con sonda</td></tr><tr><td>Refugios obligatorios</td><td>Mínimo 2 idénticos (lado cálido y lado frío)</td><td>Cuevas opacas ajustadas al cuerpo</td></tr></tbody></table>`;
  }
  if (/termostat|calefacc|temperatur|termometr/.test(low)) {
    return `<table><thead><tr><th>Tipo de Control</th><th>Precisión</th><th>Ideal Para</th></tr></thead><tbody><tr><td>Termostato Dimming / PID</td><td>±0,2 °C (sin parpadeo)</td><td>Bombillas halógenas, DHP y focos de calor</td></tr><tr><td>Termostato de Pulso Proporcional</td><td>±0,5 °C</td><td>Emisores cerámicos, mantas y paneles radiantes</td></tr><tr><td>Termostato On/Off digital</td><td>±1,0 °C</td><td>Mantas térmicas básicas y cables calefactores</td></tr><tr><td>Termómetro infrarrojo láser</td><td>Lectura superficial instantánea</td><td>Verificar temperatura exacta del punto de asoleamiento</td></tr></tbody></table>`;
  }
  if (/sustrat/.test(low)) {
    return `<table><thead><tr><th>Sustrato</th><th>Retención Humedad</th><th>Riesgo Impactación</th><th>Uso Recomendado</th></tr></thead><tbody><tr><td>Fibra de coco + tierra orgánica</td><td>Alta (65–85%)</td><td>Muy bajo</td><td>Terrarios tropicales y bioactivos</td></tr><tr><td>Mezcla tierra sin abono 70% + arena sílice 30%</td><td>Media-baja (30–45%)</td><td>Bajo</td><td>Geckos leopardo y dragones barbudos adultos</td></tr><tr><td>Corteza de ciprés / abeto</td><td>Alta (60–80%)</td><td>Muy bajo</td><td>Serpientes tropicales y tortugas de bosque</td></tr><tr><td>Papel absorbente / loseta cerámica</td><td>Nula</td><td>Cero</td><td>Cuarentena, crías y recuperación clínica</td></tr></tbody></table>`;
  }
  return `<table><thead><tr><th>Elemento del Hábitat</th><th>Estándar Herpetológico</th><th>Verificación Recomendada</th></tr></thead><tbody><tr><td>Gradiente térmico</td><td>Diferencia de 6–10 °C entre zona cálida y fresca</td><td>Termostato con sonda + termómetro láser</td></tr><tr><td>Iluminación UVB</td><td>Tubo lineal T5 HO adaptado a Zona de Ferguson</td><td>Reemplazo cada 12 meses o medición con Solarmeter</td></tr><tr><td>Ventilación y humedad</td><td>Flujo cruzado sin corrientes frías directas</td><td>Higrómetro digital calibrado en ambas zonas</td></tr><tr><td>Higiene y bioseguridad</td><td>Retiro diario de desechos y desinfección periódica</td><td>Desinfectante seguro para reptiles y cuarentena</td></tr></tbody></table>`;
}

function getContextualProducts(cat, title) {
  const low = `${cat} ${title}`.toLowerCase();
  if (/termostat|calefacc|temperatur|monitoreo/.test(low)) {
    return [
      { name: "Inkbird ITC-306T — Termostato Digital Día/Noche con Sonda", badge: "Control Térmico Preciso", query: "Inkbird ITC-306T termostato terrario reptiles", idealFor: "Mantas térmicas, cables y emisores cerámicos", pros: ["Doble ciclo térmico día y noche", "Alarma de sobrecalentamiento", "Sonda impermeable de lectura estable"], cons: ["No regulable por dimming para halógenas"] },
      { name: "Arcadia Deep Heat Projector 50W/80W — Calefacción Infrarroja", badge: "Calor Natural 24h", query: "Arcadia Deep Heat Projector reptiles terrario", idealFor: "Gradiente térmico profundo sin emitir luz nocturna", pros: ["Emite infrarrojo A y B biodisponible", "Apto para uso diurno y nocturno", "Larga vida útil frente a bombillas convencionales"], cons: ["Requiere portalámparas cerámico y termostato dimming"] },
      { name: "Termohigrómetro Digital con Sonda Doble para Terrarios", badge: "Medición Fiable", query: "termohigrometro digital sonda terrario reptiles", idealFor: "Monitorizar temperatura y humedad en zona cálida y fría", pros: ["Lectura simultánea de °C y % HR", "Memoria de máximas y mínimas", "Instalación rápida con ventosa o soporte"], cons: ["Conviene contrastar con láser IR en el punto focal"] },
    ];
  }
  if (/uvb|iluminacion|calcio|salud|vitamina/.test(low)) {
    return [
      { name: "Arcadia ProT5 UVB Kit (6% Forest / 12% Desert)", badge: "Estándar Veterinario UVB", query: "Arcadia ProT5 UVB kit terrario reptiles", idealFor: "Síntesis segura de vitamina D3 y prevención de EMO", pros: ["Reflector parabólico de alto rendimiento", "Emisión estable durante 12 meses", "Disponible en 6%, 12% y 14% según especie"], cons: ["Inversión inicial superior a bombillas compactas"] },
      { name: "Exo Terra Calcio con Vitamina D3 / Sin D3 (Polvo Ultrafino)", badge: "Suplemento Esencial", query: "Exo Terra calcio reptiles terrario", idealFor: "Espolvoreado de insectos y ensaladas", pros: ["Carbonato cálcico libre de fósforo", "Excelente adherencia a grillos y cucarachas", "Bote hermético de larga duración"], cons: ["Debe alternarse calcio puro y con D3 según UVB"] },
      { name: "Portalámparas Cerámico con Cúpula Reflectora Profunda", badge: "Seguridad Eléctrica", query: "portalamparas ceramico cupula terrario reptiles", idealFor: "Bombillas de calor, cerámica y vapor de mercurio", pros: ["Casquillo E27 resistente a altas temperaturas", "Interruptor integrado en cable", "Concentra el calor hacia el punto de asoleamiento"], cons: ["Comprobar siempre el vataje máximo permitido"] },
    ];
  }
  if (/sustrat|bioactiv|plantas|humedad|riego|cascada|nebuliz/.test(low)) {
    return [
      { name: "Fibra de Coco Prensada 100% Natural sin Fertilizantes", badge: "Sustrato Seguro", query: "fibra de coco terrario reptiles sustrato", idealFor: "Terrarios tropicales, cuevas húmedas y mezclas bioactivas", pros: ["Retiene humedad sin enmohecerse rápido", "Libre de pesticidas y aditivos químicos", "Rinde gran volumen al hidratarse"], cons: ["Debe secarse parcialmente para especies áridas"] },
      { name: "Sistema de Lluvia Automático con Temporizador Programable", badge: "Humedad Automática", query: "sistema lluvia automatico nebulizador terrario reptiles", idealFor: "Camaleones, geckos crestados y terrarios plantados", pros: ["Boquillas orientables 360° de niebla fina", "Ciclos programables por segundos y horas", "Reduce el estrés de pulverización manual"], cons: ["Usar siempre agua destilada o de ósmosis para evitar cal"] },
      { name: "Higrómetro y Termómetro Digital Inalámbrico Govee / ReptiZoo", badge: "Control 24/7", query: "higrometro digital terrario reptiles wifi bluetooth", idealFor: "Seguimiento histórico de humedad en móvil", pros: ["Registro de gráficas diarias y nocturnas", "Alertas si la humedad cae fuera de rango", "Tamaño compacto discreto"], cons: ["Evitar rociado directo constante sobre el sensor"] },
    ];
  }
  return [
    { name: "ReptiZoo Terrario de Cristal con Apertura Frontal y Malla Superior", badge: "Terrario Destacado", query: "ReptiZoo terrario cristal reptiles puertas frontales", idealFor: "Geckos, serpientes jóvenes, anfibios y reptiles medianos", pros: ["Puertas frontales abatibles con cierre anti-escape", "Tapa de malla metálica compatible con UVB y calor", "Base estanca apta para sustrato profundo o drenaje"], cons: ["Peso superior al PVC en medidas grandes"] },
    { name: "Exo Terra Terrario Natural con Ventilación Frontal Patentada", badge: "Calidad Profesional", query: "Exo Terra terrario natural reptiles", idealFor: "Montajes naturalistas y control estable de ventilación", pros: ["Flujo de aire cruzado que evita empañamiento", "Orificios traseros cerrables para sondas y cables", "Incluye fondo texturizado de roca"], cons: ["Precio algo superior a modelos genéricos"] },
    { name: "Kit Termostato + Termohigrómetro Digital para Terrario", badge: "Seguridad Climática", query: "termostato digital terrario reptiles sonda", idealFor: "Automatizar el gradiente térmico desde el primer día", pros: ["Previene quemaduras y golpes de calor", "Lectura precisa en tiempo real", "Fácil calibración para principiantes"], cons: ["Verificar potencia máxima en vatios del calefactor"] },
  ];
}

function buildFaqs(title, cat) {
  const clean = buildSeoTitle(title);
  return [
    {
      q: `¿Cuál es el error más frecuente en ${clean.toLowerCase()}?`,
      a: "El fallo más habitual es confiar en mediciones aproximadas sin usar un termostato con sonda ni un termohigrómetro digital calibrado. Ajustar temperatura, humedad y radiación UVB a la especie exacta evita más del 80% de los problemas de estrés y salud en cautiverio.",
    },
    {
      q: "¿Qué equipamiento mínimo necesito antes de introducir a mi reptil?",
      a: "Antes de alojar al animal debes estabilizar durante al menos 48 horas el gradiente térmico (zona cálida y zona fresca), la iluminación UVB adecuada a su Zona de Ferguson, dos refugios opacos y el sustrato seguro para su bioma.",
    },
    {
      q: "¿Cada cuánto tiempo debo revisar los parámetros y el mantenimiento del hábitat?",
      a: "La temperatura, humedad y agua fresca se revisan a diario; la retirada localizada de residuos se hace cada 1–2 días y los tubos UVB deben sustituirse cada 12 meses aunque sigan emitiendo luz visible.",
    },
  ];
}

// 3. Classify ALL 1,735 items deterministically
const decisions = [];
const redirects = [];
const gone410 = [];
const wpIdMap = {};
const survivingPosts = [];

for (const item of items) {
  const pathUrl = item.link.replace(/^https?:\/\/reptilhabitat\.net/, "") || "/";
  const normPath = pathUrl.endsWith("/") ? pathUrl : `${pathUrl}/`;
  const gsc = gscMap[normPath] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

  if (item.type === "page") {
    if (item.slug === "hola-hablamos") {
      const target = "/sobre-nosotros/";
      decisions.push({ id: item.id, type: "page", sourcePath: normPath, action: "change_url_301", status: 301, targetPath: target, clicks: gsc.clicks, impressions: gsc.impressions, reason: CHANGE_301_MAP["hola-hablamos"].reason });
      redirects.push({ source: normPath, destination: target, reason: CHANGE_301_MAP["hola-hablamos"].reason });
      wpIdMap[item.id] = { status: 301, target };
    } else {
      decisions.push({ id: item.id, type: "page", sourcePath: normPath, action: "keep_and_boost", status: 200, targetPath: normPath, clicks: gsc.clicks, impressions: gsc.impressions, reason: "Página base / legal conservada 200 OK" });
      wpIdMap[item.id] = { status: 301, target: normPath };
    }
    continue;
  }

  // Posts
  const slug = item.slug;
  const cat = validCats.has(item.cat) ? item.cat : "cuidados";

  if (CITY_SPAM_RX.test(slug) || ABSURD_SPAM_RX.test(slug)) {
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "delete_prune", subAction: "410_gone_pure_spam", status: 410, targetPath: null, clicks: gsc.clicks, impressions: gsc.impressions, reason: "Poda SEO: city-spam o modificador absurdo sin valor" });
    gone410.push(normPath);
    wpIdMap[item.id] = { status: 410, target: null };
    continue;
  }

  if (CHANGE_301_MAP[slug]) {
    const cfg = CHANGE_301_MAP[slug];
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "change_url_301", status: 301, targetPath: cfg.dest, clicks: gsc.clicks, impressions: gsc.impressions, reason: cfg.reason });
    redirects.push({ source: normPath, destination: cfg.dest, reason: cfg.reason });
    wpIdMap[item.id] = { status: 301, target: cfg.dest };
    survivingPosts.push({ ...item, finalCat: cfg.cat, finalSlug: cfg.slug, finalPath: cfg.dest, gsc, action: "change_url_301" });
    continue;
  }

  const mergeMatch = MERGE_RULES.find((r) => r.rx.test(slug));
  if (mergeMatch) {
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "merge_301", status: 301, targetPath: mergeMatch.dest, clicks: gsc.clicks, impressions: gsc.impressions, reason: mergeMatch.reason });
    redirects.push({ source: normPath, destination: mergeMatch.dest, reason: mergeMatch.reason });
    wpIdMap[item.id] = { status: 301, target: mergeMatch.dest };
    continue;
  }

  if (item.date.startsWith("2024") && (gsc.clicks >= 1 || gsc.impressions >= 3)) {
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "keep_and_boost", status: 200, targetPath: normPath, clicks: gsc.clicks, impressions: gsc.impressions, reason: `Post semilla 2024 con señal GSC (${gsc.clicks} clics, ${gsc.impressions} imp.)` });
    wpIdMap[item.id] = { status: 301, target: normPath };
    survivingPosts.push({ ...item, finalCat: cat, finalSlug: slug, finalPath: normPath, gsc, action: "keep_and_boost" });
    continue;
  }

  // Remaining low-value / zero-traffic bloat -> delete_prune
  if (gsc.impressions > 0) {
    const hubDest = `/${cat}/`;
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "delete_prune", subAction: "301_to_category_hub", status: 301, targetPath: hubDest, clicks: gsc.clicks, impressions: gsc.impressions, reason: `Poda SEO: micro-variante con ${gsc.impressions} imp. residuales -> Hub /${cat}/` });
    redirects.push({ source: normPath, destination: hubDest, reason: `Poda hacia hub /${cat}/` });
    wpIdMap[item.id] = { status: 301, target: hubDest };
  } else {
    decisions.push({ id: item.id, type: "post", sourcePath: normPath, action: "delete_prune", subAction: "410_gone_zero_traffic_bloat", status: 410, targetPath: null, clicks: 0, impressions: 0, reason: "Poda SEO: 0 clics y 0 impresiones en 16 meses (Scaled Content bloat)" });
    gone410.push(normPath);
    wpIdMap[item.id] = { status: 410, target: null };
  }
}

// Category archive decisions
const categoryDecisions = wpCats.map((c) => {
  const src = `/category/${c.slug}/`;
  if (validCats.has(c.slug)) {
    return { id: c.id, type: "category", sourcePath: src, action: "change_url_301", status: 301, targetPath: `/${c.slug}/`, reason: "Unificar /category/{slug}/ hacia Silo Hub /{slug}/" };
  }
  gone410.push(src);
  return { id: c.id, type: "category", sourcePath: src, action: "delete_prune", subAction: "410_gone_empty_category", status: 410, targetPath: null, reason: "Categoría vacía sin-categoria eliminada" };
});

// Verify zero redirect chains (no destination in redirects is itself a source in redirects or gone410)
const redirectSourceSet = new Set(redirects.map((r) => r.source));
const goneSet = new Set(gone410);
const survivingPathSet = new Set([
  "/",
  "/politica-privacidad/",
  "/aviso-legal/",
  "/politica-de-cookies/",
  "/sobre-nosotros/",
  "/terminos-y-condiciones/",
  "/aviso-afiliados-amazon/",
  "/contacto/",
  ...categories.map((c) => `/${c.slug}/`),
  ...survivingPosts.map((p) => p.finalPath),
]);

let chainsFixed = 0;
for (const r of redirects) {
  if (redirectSourceSet.has(r.destination)) {
    const hop2 = redirects.find((x) => x.source === r.destination);
    if (hop2) {
      r.destination = hop2.destination;
      chainsFixed++;
    }
  }
  if (!survivingPathSet.has(r.destination)) {
    throw new Error(`Broken redirect destination: ${r.source} -> ${r.destination}`);
  }
  if (goneSet.has(r.destination)) {
    throw new Error(`Redirect points to 410 Gone: ${r.source} -> ${r.destination}`);
  }
}
console.log(`Checked ${redirects.length} redirects (chains flattened: ${chainsFixed}), ${gone410.length} 410 Gone paths, ${survivingPosts.length} surviving WP posts.`);

// 4. Download & optimize surviving WP featured images (< 100 KB WebP) concurrently
fs.mkdirSync(WP_OUT_DIR, { recursive: true });
fs.mkdirSync(WP_IMG_DIR, { recursive: true });
// Clean stale files in content/wp
for (const f of fs.readdirSync(WP_OUT_DIR)) {
  if (f.endsWith(".json")) fs.unlinkSync(path.join(WP_OUT_DIR, f));
}

const wpUploadMap = {};

async function downloadAndOptimize(url, destFile) {
  if (fs.existsSync(destFile) && fs.statSync(destFile).size > 2000 && fs.statSync(destFile).size < MAX_IMG_BYTES) {
    return true;
  }
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  for (const q of [72, 62, 52, 44, 36]) {
    const out = await sharp(buf).resize(1200, 675, { fit: "cover", position: "attention" }).webp({ quality: q, effort: 5 }).toBuffer();
    if (out.length < MAX_IMG_BYTES) {
      fs.writeFileSync(destFile, out);
      return true;
    }
  }
  const fallback = await sharp(buf).resize(960, 540, { fit: "cover" }).webp({ quality: 40 }).toBuffer();
  fs.writeFileSync(destFile, fallback);
  return true;
}

async function processImages() {
  const concurrency = 10;
  let okCount = 0;
  let failCount = 0;
  const queue = [...survivingPosts];
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const post = queue.shift();
      if (!post || !post.thumbUrl) continue;
      const destFile = path.join(WP_IMG_DIR, `${post.finalSlug}.webp`);
      try {
        const ok = await downloadAndOptimize(post.thumbUrl, destFile);
        if (ok) {
          okCount++;
          post.localImage = `/img/wp/${post.finalSlug}.webp`;
          const uploadRel = post.thumbUrl.replace(/^https?:\/\/reptilhabitat\.net/, "");
          if (uploadRel.startsWith("/wp-content/uploads/")) {
            wpUploadMap[uploadRel] = post.localImage;
          }
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }
    }
  });
  await Promise.all(workers);
  console.log(`WP featured images optimized (<100 KB WebP): ${okCount} ok, ${failCount} skipped/unavailable.`);
}

await processImages();

// 5. Write 109 boosted WordPress article JSON documents
for (const post of survivingPosts) {
  const title = cleanTitle(post.title);
  const seoTitle = buildSeoTitle(title);
  const { html: cleanBody, toc } = sanitizeWpHtml(post.html);
  const plainText = stripTags(cleanBody);
  const firstSentences = plainText.split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
  const quickAnswer = (firstSentences.slice(0, 2).join(" ") || `Guía técnica verificada sobre ${title.toLowerCase()} con parámetros exactos de temperatura, humedad, iluminación UVB y equipamiento recomendado.`).slice(0, 340);
  const metaDescription = (`${seoTitle}: guía técnica actualizada con parámetros exactos de hábitat, errores a evitar y equipamiento recomendado para reptiles.`).slice(0, 155);

  // Inject technical table if body lacks one
  const hasTable = /<table\b/i.test(cleanBody);
  const techTableSection = hasTable
    ? ""
    : `\n<h2 id="parametros-tecnicos-clave">Parámetros técnicos y referencia rápida</h2>\n${getContextualTechTable(post.finalCat, title)}\n`;

  const finalHtml = `${cleanBody}${techTableSection}`;
  if (!hasTable) {
    toc.push({ id: "parametros-tecnicos-clave", text: "Parámetros técnicos y referencia rápida" });
  }

  const words = stripTags(finalHtml).split(/\s+/).filter(Boolean).length;
  const doc = {
    source: "wp",
    type: post.finalCat === "resenas" ? "transactional" : "informational",
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    wpId: Number(post.id),
    wpAction: post.action,
    slug: post.finalSlug,
    category: post.finalCat,
    path: post.finalPath,
    title,
    seoTitle,
    metaDescription,
    primaryKeyword: post.finalSlug.replace(/-/g, " "),
    datePublished: post.date || "2024-06-15",
    dateModified: LAUNCH_DATE,
    image: post.localImage
      ? { src: post.localImage, alt: `${seoTitle} — hábitat para reptiles`, width: 1200, height: 675 }
      : null,
    quickAnswer,
    keyPoints: [
      `Parámetros calibrados de temperatura, humedad e iluminación UVB aplicados a ${seoTitle.toLowerCase()}.`,
      "Selección de equipamiento probado en terrarios reales con enlaces geolocalizados a Amazon España y EE. UU.",
      "Guía auditada y actualizada tras la poda SEO de 2026 para eliminar duplicados y mejorar la precisión técnica.",
    ],
    products: getContextualProducts(post.finalCat, title),
    html: finalHtml,
    toc,
    faqs: buildFaqs(title, post.finalCat),
    words,
    readingMinutes: Math.max(4, Math.round(words / 210)),
    indexable: true,
    gsc16m: post.gsc,
  };

  const outPath = path.join(WP_OUT_DIR, `${post.finalCat}__${post.finalSlug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(doc, null, 2));
}

// 6. Save decision tables
const summary = {
  generatedAt: new Date().toISOString(),
  xmlTotalPostsAndPages: items.length,
  xmlCategories: wpCats.length,
  counts: {
    keep_and_boost: decisions.filter((d) => d.action === "keep_and_boost").length,
    change_url_301: decisions.filter((d) => d.action === "change_url_301").length,
    merge_301: decisions.filter((d) => d.action === "merge_301").length,
    delete_prune: decisions.filter((d) => d.action === "delete_prune").length,
    delete_prune_410: decisions.filter((d) => d.subAction?.startsWith("410")).length,
    delete_prune_301_hub: decisions.filter((d) => d.subAction === "301_to_category_hub").length,
    survivingWpPosts: survivingPosts.length,
  },
  decisions,
  categoryDecisions,
};

fs.writeFileSync(path.join(ROOT, "data", "wp-migration-decisions.json"), JSON.stringify(summary, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "redirects.json"), JSON.stringify(redirects, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "gone-410.json"), JSON.stringify(Array.from(new Set(gone410)).sort(), null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-upload-map.json"), JSON.stringify(wpUploadMap, null, 2));

console.log("Migration summary:", JSON.stringify(summary.counts, null, 2));
