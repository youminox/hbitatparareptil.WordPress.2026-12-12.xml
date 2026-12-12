#!/usr/bin/env node
/**
 * Generates data/seo-plan.json (1 JSON object per line, 1,600 lines total):
 *   - 800 transactional + 800 informational
 *   - 0% slug / primaryKeyword cannibalization against the 109 surviving WP articles or within the 1,600 items
 *   - EXACTLY 20 transactional flagship items marked requiresImage: true (all Day-1 indexed)
 *   - 320 Day-1 "indexed" items (20% = 160 transactional + 160 informational, releaseAt: "2026-12-12")
 *   - 1,280 "vault" items (80% = 640 transactional + 640 informational) scheduled uniformly day-by-day
 *     at 160/month (20 days x 5 + 10 days x 6 per 30-day cycle) over 8 months (2026-12-13..2027-08-12)
 *     in strict Round-Robin across clusters and alternating transactional <-> informational.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const OUT_PLAN = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-12";

// Load surviving WP slugs & keywords to guarantee 0% cannibalization
const wpSlugs = new Set();
const wpKeywords = new Set();
for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json"))) {
  const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
  wpSlugs.add(doc.slug);
  wpKeywords.add(normKey(doc.primaryKeyword || doc.slug));
}

function normKey(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 68);
}

// Rich herpetological species matrix (32 real distinct species with exact biological parameters)
const SPECIES = [
  { id: "dragon-barbudo", name: "Dragón barbudo", sci: "Pogona vitticeps", biome: "desértico", size: "120×60×60 cm", basking: "40–42 °C", cool: "26–28 °C", night: "20–22 °C", hum: "25–35%", uvb: "UVB 12–14% T5 HO (Ferguson 3–4)", diet: "omnívoro (insectos y hojas verdes)", imgDesc: "arid bearded dragon terrarium with slate basking rocks, driftwood branch, desert sand-soil mix and linear T5 UVB hood" },
  { id: "gecko-leopardo", name: "Gecko leopardo", sci: "Eublepharis macularius", biome: "árido-rocoso", size: "90×45×45 cm", basking: "32–34 °C", cool: "23–25 °C", night: "19–21 °C", hum: "30–40% (cueva húmeda 70%)", uvb: "UVB 2.4–7% T5 (Ferguson 1)", diet: "insectívoro estricto", imgDesc: "naturalistic arid leopard gecko terrarium with layered slate hides, humid moss cave, terracotta soil-sand blend and subtle warm lighting" },
  { id: "gecko-crestado", name: "Gecko crestado", sci: "Correlophus ciliatus", biome: "tropical-arbóreo", size: "45×45×90 cm", basking: "25–27 °C", cool: "21–23 °C", night: "18–20 °C", hum: "60–80% con secado diurno", uvb: "UVB 2.4–6% T5 (Ferguson 1)", diet: "frugívoro-insectívoro (papilla CGD + insectos)", imgDesc: "tall vertical bioactive crested gecko glass terrarium filled with pothos, bromeliads, cork bark tubes and mist droplets on glass" },
  { id: "camaleon-velado", name: "Camaleón velado", sci: "Chamaeleo calyptratus", biome: "arbóreo-subtropical", size: "60×60×120 cm", basking: "31–33 °C", cool: "22–24 °C", night: "16–18 °C", hum: "45–55% día · 80–90% noche", uvb: "UVB 6% T5 HO (Ferguson 2–3)", diet: "insectívoro con hojas frescas ocasionales", imgDesc: "tall aluminum screen chameleon enclosure filled with live ficus benjamina branches, vine perches, misting nozzle and T5 UVB fixture" },
  { id: "camaleon-pantera", name: "Camaleón pantera", sci: "Furcifer pardalis", biome: "tropical-arbóreo", size: "60×60×120 cm", basking: "30–32 °C", cool: "22–24 °C", night: "18–20 °C", hum: "55–65% día · 85–95% noche", uvb: "UVB 6% T5 HO (Ferguson 2–3)", diet: "insectívoro variado", imgDesc: "lush vertical panther chameleon screen habitat with schefflera plants, horizontal bamboo perches and fine mist system" },
  { id: "piton-bola", name: "Pitón bola", sci: "Python regius", biome: "sabana-húmeda", size: "120×60×60 cm", basking: "31–33 °C", cool: "24–26 °C", night: "23–25 °C", hum: "65–75% (80% en muda)", uvb: "UVB 6% T5 suave (Ferguson 1–2)", diet: "carnívoro (roedores descongelados)", imgDesc: "sleek black PVC ball python enclosure with sliding glass doors, two identical dark hides, cypress mulch and radiant heat panel" },
  { id: "serpiente-maiz", name: "Serpiente del maíz", sci: "Pantherophis guttatus", biome: "templado-boscoso", size: "120×60×60 cm", basking: "29–31 °C", cool: "23–25 °C", night: "20–22 °C", hum: "45–60%", uvb: "UVB 6% T5 (Ferguson 1–2)", diet: "carnívoro (ratones descongelados)", imgDesc: "front-opening corn snake glass terrarium with aspen and coco bedding, climbing branches, mossy hide and digital hygrometer" },
  { id: "boa-constrictor", name: "Boa constrictor", sci: "Boa imperator", biome: "tropical-selvático", size: "180×90×90 cm", basking: "31–33 °C", cool: "25–27 °C", night: "23–25 °C", hum: "65–75%", uvb: "UVB 6% T5 (Ferguson 2)", diet: "carnívoro (presas descongeladas proporcionales)", imgDesc: "large heavy-duty PVC boa constrictor terrarium with sturdy climbing shelf, large soaking water bowl and overhead radiant heater" },
  { id: "tortuga-rusa", name: "Tortuga rusa", sci: "Testudo horsfieldii", biome: "estepario-seco", size: "150×80×50 cm", basking: "34–36 °C", cool: "21–24 °C", night: "16–19 °C", hum: "35–50%", uvb: "UVB 12% T5 HO (Ferguson 3)", diet: "herbívoro estricto de hojas fibrosas", imgDesc: "open-top wooden tortoise table with deep topsoil-sand digging substrate, flat slate feeding stone, cork log and linear UVB bar" },
  { id: "tortuga-sulcata", name: "Tortuga sulcata", sci: "Centrochelys sulcata", biome: "sabana-árida", size: "240×120 cm (exterior adulto)", basking: "36–39 °C", cool: "24–27 °C", night: "20–22 °C", hum: "40–60% (crías 75% en cámara)", uvb: "UVB 12–14% T5 HO (Ferguson 3–4)", diet: "herbívoro (gramíneas y heno 80%)", imgDesc: "large heated sulcata tortoise indoor starter enclosure with closed-chamber humidity dome, orchard grass hay and slate tiles" },
  { id: "tortuga-mediterranea", name: "Tortuga mediterránea", sci: "Testudo hermanni", biome: "mediterráneo", size: "150×80×50 cm", basking: "33–35 °C", cool: "21–24 °C", night: "16–18 °C", hum: "45–60%", uvb: "UVB 12% T5 HO (Ferguson 3)", diet: "herbívoro mediterráneo (diente de león, escarola)", imgDesc: "sunlit Mediterranean tortoise wooden habitat with rosemary herbs, natural clay soil and overhead UVB lamp" },
  { id: "tortuga-orejas-rojas", name: "Tortuga de orejas rojas", sci: "Trachemys scripta elegans", biome: "acuático-dulceacuícola", size: "120×50×50 cm (300 L)", basking: "32–34 °C en zona seca", cool: "24–26 °C agua", night: "22–24 °C agua", hum: "Acuático + plataforma seca", uvb: "UVB 10–12% T5 sobre rampa seca", diet: "omnívoro acuático", imgDesc: "crystal-clear aquatic turtle tank with elevated dry basking platform, external canister filter intake, UVB lamp and river pebbles" },
  { id: "escinco-lengua-azul", name: "Escinco de lengua azul", sci: "Tiliqua scincoides", biome: "semiárido-boscoso", size: "120×60×60 cm", basking: "38–40 °C", cool: "24–26 °C", night: "20–22 °C", hum: "40–60%", uvb: "UVB 6–12% T5 (Ferguson 2–3)", diet: "omnívoro (vegetales, caracoles, proteína magra)", imgDesc: "spacious 4x2x2 PVC blue-tongue skink terrarium with deep cypress-soil digging substrate, flat basking slab and sturdy cork hides" },
  { id: "uromastyx", name: "Uromastyx", sci: "Uromastyx geyri", biome: "hiperárido-desértico", size: "120×60×60 cm", basking: "48–52 °C", cool: "28–30 °C", night: "20–22 °C", hum: "15–25%", uvb: "UVB 14% T5 HO (Ferguson 4)", diet: "herbívoro estricto (hojas, flores y semillas)", imgDesc: "high-heat arid desert uromastyx terrarium with stacked red sandstone crevices, excavator clay burrow and intense basking halogen" },
  { id: "gecko-gargola", name: "Gecko gárgola", sci: "Rhacodactylus auriculatus", biome: "tropical-arbóreo", size: "45×45×90 cm", basking: "26–28 °C", cool: "21–23 °C", night: "18–20 °C", hum: "55–75% con ciclo seco", uvb: "UVB 2.4–6% T5 (Ferguson 1)", diet: "frugívoro-insectívoro", imgDesc: "vertical gargoyle gecko bioactive terrarium with textured cork bark background, broad dracaena leaves and elevated magnetic feeding ledge" },
  { id: "gecko-diurno-madagascar", name: "Gecko diurno de Madagascar", sci: "Phelsuma grandis", biome: "tropical-luminoso", size: "60×45×90 cm", basking: "32–34 °C", cool: "24–26 °C", night: "20–22 °C", hum: "65–80%", uvb: "UVB 6% T5 HO (Ferguson 2–3)", diet: "insectívoro y néctar/papilla", imgDesc: "bright planted day gecko glass terrarium with smooth bamboo poles, sansevieria leaves and crisp full-spectrum LED plus UVB bar" },
  { id: "anolis-verde", name: "Anolis verde", sci: "Anolis carolinensis", biome: "subtropical-arbóreo", size: "45×45×60 cm", basking: "30–32 °C", cool: "23–25 °C", night: "19–21 °C", hum: "60–75%", uvb: "UVB 6% T5 HO (Ferguson 2–3)", diet: "insectívoro pequeño", imgDesc: "compact planted green anole terrarium with mossy twigs, bromeliads, fine water misting droplets and daylight LED bar" },
  { id: "gecko-cola-gorda", name: "Gecko de cola gorda africano", sci: "Hemitheconyx caudicinctus", biome: "sabana-húmeda", size: "90×45×45 cm", basking: "31–33 °C", cool: "24–26 °C", night: "21–22 °C", hum: "55–70%", uvb: "UVB 2.4–7% T5 (Ferguson 1)", diet: "insectívoro nocturno", imgDesc: "humid savannah fat-tailed gecko terrarium with rich coco-earth substrate, mossy humid hide and warm overhead projector" },
  { id: "serpiente-rey-california", name: "Serpiente rey de California", sci: "Lampropeltis californiae", biome: "semiárido-templado", size: "120×60×60 cm", basking: "29–31 °C", cool: "22–24 °C", night: "19–21 °C", hum: "40–55%", uvb: "UVB 6% T5 (Ferguson 1–2)", diet: "carnívoro (roedores descongelados)", imgDesc: "clean semi-arid kingsnake PVC habitat with deep burrowing substrate, secure front locks, rock hides and water dish" },
  { id: "serpiente-falsa-coral", name: "Falsa coral (Lampropeltis triangulum)", sci: "Lampropeltis triangulum", biome: "bosque-templado", size: "100×50×50 cm", basking: "29–30 °C", cool: "22–24 °C", night: "19–21 °C", hum: "45–60%", uvb: "UVB 6% T5 (Ferguson 1–2)", diet: "carnívoro", imgDesc: "temperate woodland milksnake glass terrarium with leaf litter, cork tunnel hides and precise digital thermometer probe" },
  { id: "serpiente-hognose", name: "Serpiente nariz de cerdo (Hognose)", sci: "Heterodon nasicus", biome: "pradera-seca", size: "90×45×45 cm", basking: "32–34 °C", cool: "23–25 °C", night: "20–21 °C", hum: "30–45%", uvb: "UVB 6–12% T5 (Ferguson 2)", diet: "carnívoro (roedores pequeños)", imgDesc: "deep-substrate western hognose terrarium with 12 cm burrowing bedding, basking slate stone and low-profile desert hides" },
  { id: "dragon-agua-chino", name: "Dragón de agua chino", sci: "Physignathus cocincinus", biome: "selva-ribereña", size: "180×90×150 cm", basking: "34–36 °C", cool: "25–27 °C", night: "21–23 °C", hum: "75–85%", uvb: "UVB 6–12% T5 HO (Ferguson 2–3)", diet: "insectívoro-omnívoro", imgDesc: "huge tropical paludarium for Chinese water dragon with filtered swimming basin, thick climbing branches and overhead misting" },
  { id: "varano-sabana", name: "Varano de la sabana", sci: "Varanus exanthematicus", biome: "sabana-seca", size: "240×120×120 cm", basking: "50–55 °C", cool: "26–29 °C", night: "22–24 °C", hum: "40–60% (madriguera 75%)", uvb: "UVB 12–14% T5 HO (Ferguson 3–4)", diet: "insectívoro-invertebrados", imgDesc: "heavy-duty reinforced PVC monitor lizard enclosure with 40 cm burrowing soil depth, Retes basking stack and halogen flood cluster" },
  { id: "varano-ackie", name: "Varano Ackie (cola espinosa)", sci: "Varanus acanthurus", biome: "árido-australiano", size: "150×75×90 cm", basking: "52–58 °C", cool: "26–28 °C", night: "21–23 °C", hum: "35–50% (subsuelo 75%)", uvb: "UVB 12–14% T5 HO (Ferguson 3–4)", diet: "insectívoro activo", imgDesc: "Australian red-soil Ackie monitor PVC enclosure with wooden Retes stack, intense basking spotlight and deep digging layer" },
  { id: "iguana-verde", name: "Iguana verde", sci: "Iguana iguana", biome: "selva-tropical", size: "200×120×200 cm", basking: "36–39 °C", cool: "26–29 °C", night: "22–24 °C", hum: "70–85%", uvb: "UVB 12% T5 HO (Ferguson 3–4)", diet: "herbívoro estricto de hoja verde", imgDesc: "walk-in tropical iguana enclosure with heavy climbing limbs, elevated basking shelf, misting nozzles and high-output UVB" },
  { id: "tegu-argentino", name: "Tegú blanco y negro argentino", sci: "Salvator merianae", biome: "subtropical-boscoso", size: "240×120×120 cm", basking: "43–46 °C", cool: "25–28 °C", night: "21–23 °C", hum: "65–80%", uvb: "UVB 12% T5 HO (Ferguson 3–4)", diet: "omnívoro variado", imgDesc: "massive insulated PVC Argentine tegu habitat with deep cypress-soil substrate, soaking tub and multi-lamp basking array" },
  { id: "piton-arboricola-verde", name: "Pitón arborícola verde", sci: "Morelia viridis", biome: "selva-pluvial", size: "90×60×90 cm", basking: "31–32 °C", cool: "25–26 °C", night: "23–24 °C", hum: "75–90%", uvb: "UVB 6% T5 suave (Ferguson 1–2)", diet: "carnívoro", imgDesc: "black PVC arboreal green tree python terrarium with removable horizontal perches, live philodendrons and radiant heat panel" },
  { id: "piton-alfombra", name: "Pitón alfombra", sci: "Morelia spilota", biome: "semi-arbóreo", size: "150×60×90 cm", basking: "32–34 °C", cool: "24–26 °C", night: "21–23 °C", hum: "55–70%", uvb: "UVB 6% T5 (Ferguson 2)", diet: "carnívoro", imgDesc: "semi-arboreal carpet python PVC enclosure with sturdy horizontal basking branches, elevated hide box and LED lighting" },
  { id: "gecko-tokay", name: "Gecko tokay", sci: "Gekko gecko", biome: "selva-asiática", size: "60×45×90 cm", basking: "31–33 °C", cool: "24–26 °C", night: "21–23 °C", hum: "65–80%", uvb: "UVB 6% T5 (Ferguson 1–2)", diet: "insectívoro grande", imgDesc: "vertical cork-lined tokay gecko terrarium with tall vertical bark slabs, lush epipremnum vines and automatic misting" },
  { id: "gecko-leachianus", name: "Gecko gigante de Nueva Caledonia (Leachianus)", sci: "Rhacodactylus leachianus", biome: "bosque-húmedo", size: "60×60×120 cm", basking: "26–28 °C", cool: "21–23 °C", night: "18–20 °C", hum: "65–80%", uvb: "UVB 2.4–6% T5 (Ferguson 1)", diet: "frugívoro-omnívoro", imgDesc: "large vertical bioactive leachianus gecko terrarium with thick hollow cork rounds, bromeliads and magnetic feeding cups" },
  { id: "tortuga-estrellada-india", name: "Tortuga estrellada de la India", sci: "Geochelone elegans", biome: "monzónico-semiárido", size: "150×80×60 cm", basking: "34–36 °C", cool: "24–26 °C", night: "21–23 °C", hum: "55–75%", uvb: "UVB 12% T5 HO (Ferguson 3)", diet: "herbívoro rico en fibra", imgDesc: "closed-chamber Indian star tortoise enclosure with warm humid hide, dark coco-soil substrate and linear UVB T5 tube" },
  { id: "clamidosaurio", name: "Clamidosaurio (Lagarto con volantes)", sci: "Chlamydosaurus kingii", biome: "bosque-abierto-tropical", size: "120×60×150 cm", basking: "38–40 °C", cool: "26–28 °C", night: "22–24 °C", hum: "60–75%", uvb: "UVB 12% T5 HO (Ferguson 3)", diet: "insectívoro arbóreo", imgDesc: "tall vertical frilled dragon terrarium with thick rough vertical trunks, warm halogen basking spot and T5 UVB hood" },
];

// Hardware / brand review & comparison catalogs
const BRANDS_TERRARIUMS = [
  "Exo Terra Natural Glass", "ReptiZoo Puerta Frontal", "ReptiZoo Desmontable RK", "Zoo Med Naturalistic",
  "Phailozoo PVC 120 Galones", "Zilla Front Opening", "Habistat PVC Pro", "Lucky Reptile FurniTarrium",
  "Trixie Terrario Cristal", "Komodo Habitat Vidrio", "ReptiBreeze Malla Aluminio", "Exo Terra Screen Terrarium",
  "ReptiZoo Paludario Estanco", "Zoo Med ReptiHabitat Kit", "Exo Terra Terrario Vertical 45x45x90",
  "ReptiZoo Terrario Vertical 60x45x90", "Phailozoo Terrario PVC Apilable", "Dubia.com Estilo PVC 4x2x2",
  "ReptiZoo Mini Terrario Crías", "Exo Terra Faunarium Cuarentena",
];

const BRANDS_UVB = [
  "Arcadia ProT5 12% Desert", "Arcadia ProT5 6% Forest", "Arcadia ProT5 14% Dragon", "Arcadia ShadeDweller 7%",
  "Arcadia ShadeDweller Arboreal 2.4%", "Zoo Med ReptiSun 10.0 T5 HO", "Zoo Med ReptiSun 5.0 T5 HO",
  "Exo Terra Reptile UVB 150 T5", "Exo Terra Reptile UVB 100 T5", "Exo Terra Reptile UVB 200",
  "ReptiZoo Kit Lineal T5 HO 10.0", "ReptiZoo Kit Lineal T5 HO 5.0", "Arcadia LumenIZE ProT5 Bluetooth",
  "Lucky Reptile Bright Sun UV Desert", "Lucky Reptile Bright Sun UV Jungle", "Zoo Med PowerSun Vapor Mercurio",
  "Exo Terra Solar Glo 125W", "Arcadia Jungle Dawn LED Bar", "Solarmeter 6.5R Medidor UVI",
  "ReptiZoo Reflector Doble Cúpula",
];

const BRANDS_CLIMATE = [
  "Habistat Dimming Thermostat 600W", "Habistat Pulse Proportional", "Exo Terra Thermostat 600W Dimming",
  "Exo Terra Thermostat 300W Día/Noche", "Inkbird ITC-306T Doble Ciclo", "Inkbird ITC-308 Wifi",
  "Inkbird IHC-200 Higrostato", "ReptiZoo Termostato Dimming PID", "Microclimate Evo Connected",
  "Arcadia Deep Heat Projector 50W", "Arcadia Deep Heat Projector 80W", "Arcadia Halogen Basking Spot 75W",
  "Exo Terra Ceramic Heater 100W", "Zoo Med Ceramic Heat Emitter 150W", "ReptiZoo Manta Térmica Regulable",
  "Exo Terra Heat Mat Desértico", "Monsoon Solo II Sistema Lluvia", "Monsoon Multi II Nebulizador",
  "ReptiZoo Sistema Lluvia 10L", "MistKing Starter Misting System", "Coospider Nebulizador Ultrasónico",
  "Govee H5075 Termohigrómetro Bluetooth", "Govee H5100 Pack 3 Sensores", "Etekcity Termómetro Láser IR",
  "Exo Terra Combometer Digital", "Zoo Med HygroTherm Control", "ReptiZoo Ventilador Extractor Terrario",
  "Oase BioPlus Filtro Paludario", "Fluval FX4 Filtro Tortugas", "Tetra ReptoFilter Acuaterrario",
];

const BRANDS_ACCESSORIES = [
  "Arcadia EarthMix Arid", "Arcadia EarthMix Bioactivo", "Exo Terra Plantation Soil Coco",
  "Zoo Med Eco Earth Fibra Coco", "Zoo Med Forest Floor Ciprés", "Zoo Med ReptiBark Abeto",
  "Exo Terra Stone Desert Arcilla", "Zoo Med Excavator Clay", "Habistat Musgo Sphagnum",
  "Exo Terra Cueva Húmeda Reptile Den", "Zilla Rock Lair Refugio Húmedo", "ReptiZoo Fondo 3D Corteza",
  "Pangea Comedero Magnético Acrílico", "Exo Terra Liana Jungle Vine", "Arcadia EarthPro-A Multivitamínico",
  "Arcadia CalciumPro-Mg", "Exo Terra Calcio + D3", "Zoo Med ReptiVite sin D3",
  "Repashy Crested Gecko Diet", "Pangea Papilla Sandía Geckos", "F10 SC Desinfectante Veterinario",
  "Pinzas Alimentación Acero 30cm Punta Goma", "Cerradura Seguridad Deslizante Terrario",
  "Incubadora ReptiPro 6000 Digital", "Exo Terra Incubator Termoeléctrica",
];

// Target quotas per category: { slug: { T: transactional, I: informational, img: requiresImage } }
const QUOTAS = {
  "tipos-de-terrarios": { T: 130, I: 50, img: 5 },
  "equipamiento": { T: 190, I: 55, img: 5 },
  "accesorios": { T: 150, I: 45, img: 4 },
  "resenas": { T: 170, I: 0, img: 6 },
  "disenos": { T: 55, I: 85, img: 0 },
  "cuidados": { T: 25, I: 150, img: 0 },
  "nutricion": { T: 45, I: 135, img: 0 },
  "salud": { T: 15, I: 105, img: 0 },
  "comportamiento": { T: 5, I: 70, img: 0 },
  "reproduccion": { T: 10, I: 60, img: 0 },
  "consejos": { T: 5, I: 45, img: 0 },
};

const usedSlugs = new Set([...wpSlugs]);
const usedKeywords = new Set([...wpKeywords]);

const buckets = {};
for (const cat of Object.keys(QUOTAS)) {
  buckets[cat] = { T: [], I: [] };
}

function tryAdd(cat, type, slugBase, primaryKeyword, suggestedTitle, meta = {}) {
  const bucket = buckets[cat][type === "transactional" ? "T" : "I"];
  const limit = QUOTAS[cat][type === "transactional" ? "T" : "I"];
  if (bucket.length >= limit) return false;

  const slug = slugify(slugBase);
  const kwNorm = normKey(primaryKeyword);
  if (!slug || slug.length < 8) return false;
  if (usedSlugs.has(slug) || usedKeywords.has(kwNorm)) return false;

  usedSlugs.add(slug);
  usedKeywords.add(kwNorm);
  bucket.push({
    slug,
    category: cat,
    type,
    primaryKeyword,
    suggestedTitle,
    secondaryKeywords: meta.secondaryKeywords || [],
    speciesId: meta.speciesId || null,
    speciesName: meta.speciesName || null,
    biome: meta.biome || "terrario",
    equipmentFocus: meta.equipmentFocus || primaryKeyword,
    imageSubject: meta.imageSubject || null,
    imageAltBase: meta.imageAltBase || null,
    requiresImage: false,
    seoStatus: "vault",
    releaseAt: "",
    status: "pending",
  });
  return true;
}

// ============================================================================
// 1. FILL TRANSACTIONAL TOPICS (800 UNIQUE COMMERCIAL INTENTS)
// ============================================================================

// A) tipos-de-terrarios (130 T): species enclosures, sizes, materials, front-opening, PVC, mesh, racks
const TERRARIUM_ANGLES_T = [
  (s) => [`mejores-terrarios-${s.id}`, `mejores terrarios para ${s.name.toLowerCase()}`, `Mejores Terrarios para ${s.name} (${s.size}): Comparativa Real`, `a realistic ${s.imgDesc}`, `Terrario ideal para ${s.name}`],
  (s) => [`terrario-pvc-${s.id}`, `terrario pvc para ${s.name.toLowerCase()}`, `Mejores Terrarios de PVC para ${s.name}: Aislamiento y Cierres`, `a modern matte black PVC terrarium configured for ${s.name} with front sliding glass`, `Terrario de PVC para ${s.name}`],
  (s) => [`terrario-cristal-${s.id}`, `terrario de cristal para ${s.name.toLowerCase()}`, `Mejores Terrarios de Cristal para ${s.name} con Apertura Frontal`, `a front-opening glass enclosure configured for ${s.name} with stainless mesh top`, `Terrario de cristal para ${s.name}`],
  (s) => [`kit-terrario-completo-${s.id}`, `kit terrario completo ${s.name.toLowerCase()}`, `Mejores Kits de Terrario Completo para ${s.name}: Qué Incluye y Qué Cambiar`, `a starter reptile terrarium kit set up for ${s.name} with lighting and hides`, `Kit de terrario para ${s.name}`],
  (s) => [`terrario-cria-juvenil-${s.id}`, `terrario para ${s.name.toLowerCase()} bebe juvenil`, `Mejores Terrarios para ${s.name} Bebé y Juvenil sin Estrés`, null, null],
];
for (const angleFn of TERRARIUM_ANGLES_T) {
  for (const s of SPECIES) {
    const [sl, kw, ti, imgSub, imgAlt] = angleFn(s);
    tryAdd("tipos-de-terrarios", "transactional", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome, imageSubject: imgSub, imageAltBase: imgAlt });
  }
}

// B) equipamiento (190 T): UVB, thermostats, heaters, misting, hygrometers, ventilation per species & tech type
const EQUIP_ANGLES_T = [
  (s) => [`mejor-lampara-uvb-${s.id}`, `mejor lampara uvb para ${s.name.toLowerCase()}`, `Mejores Lámparas UVB T5 para ${s.name} (${s.uvb})`, `a linear T5 HO UVB lighting fixture mounted neatly above a ${s.imgDesc}`, `Lámpara UVB T5 para ${s.name}`],
  (s) => [`mejor-calefaccion-${s.id}`, `mejor calefaccion para ${s.name.toLowerCase()}`, `Mejores Sistemas de Calefacción para ${s.name}: DHP, Halógena y Cerámica`, `a deep heat projector and halogen dome lamp over a ${s.imgDesc}`, `Sistema de calefacción para ${s.name}`],
  (s) => [`mejor-termostato-${s.id}`, `mejor termostato para ${s.name.toLowerCase()}`, `Mejores Termostatos PID y Dimming para ${s.name}: Precisión Segura`, `a precision digital dimming thermostat display with probe mounted next to a ${s.imgDesc}`, `Termostato digital para ${s.name}`],
  (s) => [`mejor-higrometro-termometro-${s.id}`, `mejor termometro higrometro ${s.name.toLowerCase()}`, `Mejores Termohigrómetros Digitales con Sonda para ${s.name}`, `a wireless digital hygrometer and infrared thermometer testing a ${s.imgDesc}`, `Termohigrómetro digital para ${s.name}`],
  (s) => [`mejor-sistema-lluvia-nebulizador-${s.id}`, `mejor nebulizador lluvia ${s.name.toLowerCase()}`, `Mejores Sistemas de Lluvia y Nebulizadores para ${s.name}`, `an automatic terrarium misting system spraying fine droplets inside a ${s.imgDesc}`, `Sistema de lluvia automático para ${s.name}`],
  (s) => [`mejor-iluminacion-led-plantas-${s.id}`, `mejor iluminacion led terrario ${s.name.toLowerCase()}`, `Mejores Barras LED Full Spectrum para Terrario de ${s.name}`, null, null],
];
for (const angleFn of EQUIP_ANGLES_T) {
  for (const s of SPECIES) {
    const [sl, kw, ti, imgSub, imgAlt] = angleFn(s);
    tryAdd("equipamiento", "transactional", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome, imageSubject: imgSub, imageAltBase: imgAlt });
  }
}

// C) accesorios (150 T): substrates, hides, decor, feeders, cleaning, locks per species
const ACC_ANGLES_T = [
  (s) => [`mejor-sustrato-${s.id}`, `mejor sustrato para ${s.name.toLowerCase()}`, `Mejores Sustratos Seguros para ${s.name}: Comparativa Sin Impactación`, `natural safe substrate layers inside a ${s.imgDesc}`, `Sustrato seguro para ${s.name}`],
  (s) => [`mejores-refugios-cuevas-${s.id}`, `mejores refugios cuevas ${s.name.toLowerCase()}`, `Mejores Cuevas y Refugios Térmicos para ${s.name}`, `natural stone and resin reptile hides arranged in a ${s.imgDesc}`, `Refugios y cuevas para ${s.name}`],
  (s) => [`mejores-comederos-bebederos-${s.id}`, `mejores comederos bebederos ${s.name.toLowerCase()}`, `Mejores Comederos Antiescape y Bebederos para ${s.name}`, `ceramic escape-proof reptile dish and water bowl inside a ${s.imgDesc}`, `Comederos y bebederos para ${s.name}`],
  (s) => [`mejores-ramas-decoracion-${s.id}`, `mejores ramas decoracion terrario ${s.name.toLowerCase()}`, `Mejores Ramas, Fondos 3D y Decoración Natural para ${s.name}`, `cork bark background and natural climbing wood inside a ${s.imgDesc}`, `Decoración natural para ${s.name}`],
  (s) => [`mejores-pinzas-limpieza-${s.id}`, `accesorios limpieza manejo ${s.name.toLowerCase()}`, `Mejores Pinzas, Desinfectantes y Herramientas para ${s.name}`, null, null],
];
for (const angleFn of ACC_ANGLES_T) {
  for (const s of SPECIES) {
    const [sl, kw, ti, imgSub, imgAlt] = angleFn(s);
    tryAdd("accesorios", "transactional", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome, imageSubject: imgSub, imageAltBase: imgAlt });
  }
}

// D) resenas (170 T): concrete brand/model reviews + head-to-head versus comparisons
const ALL_MODELS = [
  ...BRANDS_TERRARIUMS.map((m) => ({ name: m, group: "terrario" })),
  ...BRANDS_UVB.map((m) => ({ name: m, group: "uvb" })),
  ...BRANDS_CLIMATE.map((m) => ({ name: m, group: "clima" })),
  ...BRANDS_ACCESSORIES.map((m) => ({ name: m, group: "accesorio" })),
];
for (const m of ALL_MODELS) {
  const s = slugify(`resena-${m.name}-opiniones`);
  tryAdd("resenas", "transactional", s, `${m.name.toLowerCase()} opiniones analisis`, `${m.name}: Análisis Técnico, Pros, Contras y Opiniones Reales`, {
    equipmentFocus: m.name,
    biome: m.group,
    imageSubject: `close-up editorial product showcase of a modern ${m.group === "terrario" ? "front-opening reptile terrarium" : m.group === "uvb" ? "T5 HO UVB reptile lighting fixture above a planted habitat" : "precision reptile climate control equipment beside a glass terrarium"} inspired by ${m.name} style without visible logos`,
    imageAltBase: `Análisis y comparativa de ${m.name}`,
  });
}
// Head-to-head comparisons to fill remaining resenas up to 170
const VS_PAIRS = [
  ["Arcadia ProT5 12%", "Zoo Med ReptiSun 10.0 T5"],
  ["Arcadia ProT5 6%", "Exo Terra Reptile UVB 100 T5"],
  ["Arcadia Deep Heat Projector", "Emisor Cerámico 100W"],
  ["Arcadia Deep Heat Projector", "Bombilla Halógena Basking"],
  ["Habistat Dimming Thermostat", "Exo Terra Thermostat 600W"],
  ["Inkbird ITC-306T", "Inkbird ITC-308 Wifi"],
  ["ReptiZoo Cristal Frontal", "Exo Terra Natural Glass"],
  ["Terrario PVC Phailozoo", "Terrario Vidrio ReptiZoo"],
  ["Terrario PVC 120x60x60", "Terrario Madera OSB Sellada"],
  ["ReptiBreeze Malla Aluminio", "Terrario Híbrido Cristal Malla"],
  ["Monsoon Multi II", "MistKing Starter Misting"],
  ["Monsoon Solo II", "ReptiZoo Sistema Lluvia 10L"],
  ["Arcadia EarthMix Arid", "Exo Terra Stone Desert"],
  ["Zoo Med Eco Earth", "Exo Terra Plantation Soil"],
  ["Zoo Med Forest Floor Ciprés", "Zoo Med ReptiBark Abeto"],
  ["Repashy CGD", "Pangea Crested Gecko Diet"],
  ["Arcadia EarthPro-A", "Zoo Med ReptiVite"],
  ["Govee H5075 Bluetooth", "Exo Terra Combometer Digital"],
  ["Fluval FX4 Tortugas", "Oase BioMaster Thermo"],
  ["F10 SC Desinfectante", "Clorhexidina Terrarios"],
];
for (const [a, b] of VS_PAIRS) {
  tryAdd("resenas", "transactional", `comparativa-${a}-vs-${b}`, `${a.toLowerCase()} vs ${b.toLowerCase()}`, `${a} vs ${b}: Comparativa Técnica y Cuál Comprar`, {
    equipmentFocus: `${a} vs ${b}`,
    biome: "comparativa",
  });
}
// Additional commercial buying guides in resenas by budget/size/spec until 170
const EXTRA_RESENAS = [
  ["mejores-terrarios-120x60x60-4x2x2", "mejores terrarios 120x60x60", "Mejores Terrarios 120×60×60 cm (4×2×2): Comparativa de PVC y Cristal"],
  ["mejores-terrarios-90x45x45", "mejores terrarios 90x45x45", "Mejores Terrarios 90×45×45 cm: Calidad, Ventilación y Cierres"],
  ["mejores-terrarios-45x45x90-verticales", "mejores terrarios verticales 45x45x90", "Mejores Terrarios Verticales 45×45×90 cm para Reptiles Arbóreos"],
  ["mejores-terrarios-60x45x90", "mejores terrarios 60x45x90", "Mejores Terrarios 60×45×90 cm: Comparativa de Puerta Frontal"],
  ["mejores-terrarios-60x45x45", "mejores terrarios 60x45x45", "Mejores Terrarios 60×45×45 cm para Juveniles y Especies Pequeñas"],
  ["mejores-terrarios-grandes-150-cm", "mejores terrarios grandes 150 cm", "Mejores Terrarios Grandes de 150 cm o Más para Reptiles Adultos"],
  ["mejores-terrarios-apilables-criadores", "mejores terrarios apilables pvc", "Mejores Terrarios Apilables de PVC para Cuartos de Reptiles"],
  ["mejores-terrarios-economicos-principiantes", "mejores terrarios economicos calidad precio", "Mejores Terrarios Económicos Calidad-Precio para Empezar Seguro"],
  ["mejores-termostatos-dimming-pid-reptiles", "mejores termostatos dimming pid reptiles", "Mejores Termostatos Dimming y PID para Bombillas Halógenas y DHP"],
  ["mejores-termostatos-pulso-proporcional", "mejores termostatos pulso proporcional reptiles", "Mejores Termostatos de Pulso Proporcional para Paneles y Cerámica"],
  ["mejores-termostatos-wifi-smart-terrarios", "mejores termostatos wifi terrarios", "Mejores Termostatos WiFi Inteligentes para Controlar tu Terrario"],
  ["mejores-termostatos-doble-zona-dia-noche", "mejores termostatos doble zona reptiles", "Mejores Termostatos de Doble Zona Día/Noche para Dos Terrarios"],
  ["mejores-paneles-radiantes-calor-reptiles", "mejores paneles radiantes calor reptiles", "Mejores Paneles Radiantes de Calor (RHP) para Terrarios de PVC"],
  ["mejores-bombillas-halogenas-asoleamiento", "mejores bombillas halogenas reptiles", "Mejores Bombillas Halógenas de Asoleamiento para Reptiles Diurnos"],
  ["mejores-lamparas-ceramica-terrarios", "mejores lamparas ceramica terrarios", "Mejores Emisores de Calor Cerámico para Terrarios sin Luz Nocturna"],
  ["mejores-mantas-termicas-regulables", "mejores mantas termicas reptiles", "Mejores Mantas Térmicas para Reptiles: Cómo Usarlas con Termostato"],
  ["mejores-cables-calefactores-terrario", "mejores cables calefactores terrario", "Mejores Cables Calefactores Siliconados para Terrarios y Racks"],
  ["mejores-tubos-uvb-t5-ho-reptiles", "mejores tubos uvb t5 ho reptiles", "Mejores Tubos Lineales UVB T5 HO: 6%, 12% y 14% Comparados"],
  ["mejores-medidores-uv-solarmeter", "mejores medidores uvb reptiles", "Mejores Medidores de Índice UV (Solarmeter 6.5R y Alternativas)"],
  ["mejores-portalamparas-ceramicos-cupulas", "mejores portalamparas ceramicos terrario", "Mejores Portalámparas Cerámicos y Cúpulas Reflectoras Seguras"],
  ["mejores-jaulas-protectoras-bombillas", "mejores jaulas protectoras bombillas reptiles", "Mejores Jaulas Protectoras Antiquemaduras para Lámparas Interiores"],
  ["mejores-temporizadores-digitales-terrario", "mejores temporizadores digitales terrario", "Mejores Temporizadores y Regletas Inteligentes para Fotoperiodo"],
  ["mejores-sistemas-lluvia-automaticos-terrario", "mejores sistemas lluvia automaticos terrario", "Mejores Sistemas de Lluvia Automáticos para Terrarios Tropicales"],
  ["mejores-nebulizadores-ultrasonicos-reptiles", "mejores nebulizadores ultrasonicos reptiles", "Mejores Nebulizadores Ultrasónicos para Humedad Controlada"],
  ["mejores-higrostatos-digitales-terrario", "mejores higrostatos digitales terrario", "Mejores Higrostatos Digitales para Automatizar Humedad en Terrarios"],
  ["mejores-termometros-infrarrojos-laser-reptiles", "mejores termometros laser infrarrojos reptiles", "Mejores Termómetros Láser Infrarrojos para Medir el Punto Focal"],
  ["mejores-higrometros-digitales-sonda", "mejores higrometros digitales sonda terrario", "Mejores Higrómetros Digitales con Sonda Calibrable para Terrarios"],
  ["mejores-incubadoras-huevos-reptiles", "mejores incubadoras huevos reptiles", "Mejores Incubadoras Digitales para Huevos de Reptiles"],
  ["mejores-filtros-externos-tortugas-agua", "mejores filtros externos tortugas agua", "Mejores Filtros Externos de Gran Caudal para Tortugas Acuáticas"],
  ["mejores-calentadores-agua-tortugas-irrompibles", "mejores calentadores agua tortugas", "Mejores Calentadores Irrompibles con Protector para Tortugas de Agua"],
  ["mejores-plataformas-zonas-secas-tortugas", "mejores plataformas zonas secas tortugas", "Mejores Zonas Secas y Rampas de Asoleamiento para Acuaterrarios"],
  ["mejores-kits-bioactivos-drenaje-malla", "mejores kits bioactivos terrario", "Mejores Kits de Drenaje, Arcilla Expandida y Malla para Bioactivos"],
  ["mejores-plantas-artificiales-seda-terrario", "mejores plantas artificiales seguras terrario", "Mejores Plantas Artificiales de Seda No Tóxicas para Terrarios"],
  ["mejores-fondos-3d-corcho-terrario", "mejores fondos 3d corcho terrario", "Mejores Fondos 3D de Corcho Natural y Resina para Terrarios"],
  ["mejores-desinfectantes-veterinarios-terrarios", "mejores desinfectantes seguros terrarios", "Mejores Desinfectantes Veterinarios Seguros para Terrarios (F10 y Más)"],
  ["mejores-transportines-calefactables-reptiles", "mejores transportines reptiles viaje", "Mejores Transportines y Bolsas Térmicas para Viajar con Reptiles"],
  ["mejores-mesas-muebles-soporte-terrarios", "mejores muebles soporte terrarios grandes", "Mejores Muebles y Estanterías Reforzadas para Terrarios Pesados"],
  ["mejores-cerraduras-antiescape-terrario", "mejores cerraduras antiescape terrario", "Mejores Cerraduras Antiescape para Terrarios de Serpientes"],
  ["mejores-criaderos-contenedores-grillos-cucarachas", "mejores contenedores criar grillos cucarachas", "Mejores Contenedores Ventilados para Mantener Grillos y Blapticas"],
  ["mejores-suplementos-calcio-d3-reptiles", "mejores suplementos calcio d3 reptiles", "Mejores Suplementos de Calcio Puro, D3 y Multivitamínicos para Reptiles"],
  ["mejores-papillas-gecko-crestado-comparativa", "mejores papillas gecko crestado", "Mejores Papillas Completas (CGD) para Gecko Crestado y Gárgola"],
  ["mejores-piensos-tortugas-terrestres-fibra", "mejores piensos tortugas terrestres", "Mejores Piensos de Fibra Complementarios para Tortugas Terrestres"],
  ["mejores-piensos-tortugas-acuaticas", "mejores piensos tortugas acuaticas", "Mejores Piensos y Sticks Equilibrados para Tortugas de Agua"],
  ["mejores-comederos-elevados-magneticos-geckos", "mejores comederos magneticos geckos", "Mejores Comederos Magnéticos Elevados para Geckos Arbóreos"],
  ["mejores-cuevas-humedas-muda-reptiles", "mejores cuevas humedas muda reptiles", "Mejores Cuevas Húmedas de Resina y Cerámica para Mudas Perfectas"],
  ["mejores-bebederos-goteo-camaleones", "mejores bebederos goteo camaleones", "Mejores Sistemas de Goteo y Fuentes Limpias para Camaleones"],
  ["mejores-sustratos-excavables-arcilla-arena", "mejores sustratos excavables reptiles", "Mejores Sustratos Excavables de Arcilla y Tierra para Reptiles Áridos"],
  ["mejores-cortezas-alcornoque-corcho-terrario", "mejores cortezas corcho natural terrario", "Mejores Tubos y Planchas de Corcho Natural para Terrarios"],
  ["mejores-balanzas-grameras-pesar-reptiles", "mejores balanzas digitales pesar reptiles", "Mejores Básculas Digitales de Precisión para Control de Peso en Reptiles"],
  ["mejores-cajas-cuarentena-tupper-ventilado", "mejores cajas cuarentena reptiles", "Mejores Recintos de Cuarentena Económicos y Fáciles de Desinfectar"],
  ["mejores-humidificadores-externos-tubo-terrario", "mejores humidificadores tubo terrario", "Mejores Humidificadores Externos con Manguera Flexible para Terrarios"],
  ["mejores-baterias-ups-cortes-luz-terrarios", "mejores sai ups cortes luz terrarios", "Mejores Baterías SAI/UPS de Respaldo para Terrarios ante Cortes de Luz"],
  ["mejores-camaras-vigilancia-interior-terrario", "mejores camaras vigilancia terrario reptiles", "Mejores Cámaras Nocturnas WiFi para Observar Reptiles sin Molestarlos"],
  ["mejores-gafas-guantes-manejo-reptiles-grandes", "mejores guantes ganchos manejo reptiles", "Mejores Ganchos Herpetológicos y Guantes para Manejo Seguro"],
  ["mejores-boquillas-filtros-agua-osmosis-terrario", "mejores filtros osmosis inversa terrarios", "Mejores Equipos de Ósmosis Inversa para Sistemas de Lluvia sin Cal"],
];
for (const [sl, kw, ti] of EXTRA_RESENAS) {
  tryAdd("resenas", "transactional", sl, kw, ti, { biome: "equipamiento" });
}

// E) disenos (55 T): bioactive kits, sealants, drainage, wood, foam, plants buying guides
for (const s of SPECIES) {
  tryAdd("disenos", "transactional", `kit-terrario-bioactivo-${s.id}`, `kit terrario bioactivo ${s.name.toLowerCase()}`, `Mejores Kits y Materiales para Terrario Bioactivo de ${s.name}`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  tryAdd("disenos", "transactional", `mejores-plantas-vivas-terrario-${s.id}`, `mejores plantas vivas terrario ${s.name.toLowerCase()}`, `Mejores Plantas Vivas Seguras para el Terrario de ${s.name}`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}

// F) cuidados (25 T): complete starter shopping lists by species
for (const s of SPECIES.slice(0, 28)) {
  tryAdd("cuidados", "transactional", `lista-compra-equipamiento-${s.id}`, `lista compra equipo completo ${s.name.toLowerCase()}`, `Lista de Compra Completa para ${s.name}: Presupuesto y Equipo Real`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}

// G) nutricion (45 T): supplements, feeders, gut-loading kits, tongs by species
for (const s of SPECIES) {
  tryAdd("nutricion", "transactional", `mejor-calcio-suplementos-${s.id}`, `mejor calcio vitaminas ${s.name.toLowerCase()}`, `Mejores Suplementos de Calcio y Vitaminas para ${s.name}`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  tryAdd("nutricion", "transactional", `mejor-alimento-comercial-${s.id}`, `mejor alimento comida ${s.name.toLowerCase()}`, `Mejores Alimentos, Insectos y Complementos para ${s.name}`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}

// H) salud (15 T): quarantine kits, veterinary disinfectants, shed-aid, first-aid
const SALUD_T = [
  ["mejor-botiquin-primeros-auxilios-reptiles", "botiquin primeros auxilios reptiles", "Mejor Botiquín de Primeros Auxilios para Reptiles: Qué Comprar"],
  ["mejores-desinfectantes-coccidios-criptosporidio", "desinfectante coccidios terrarios", "Mejores Desinfectantes contra Coccidios y Parásitos en Terrarios"],
  ["mejores-suplementos-electrolitos-hidratacion-reptiles", "electrolitos hidratacion reptiles comprar", "Mejores Electrolitos y Baños de Rehidratación para Reptiles"],
  ["mejores-sprays-ayuda-muda-reptiles", "mejor spray ayuda muda reptiles", "Mejores Sprays y Soluciones de Ayuda a la Muda para Reptiles"],
  ["mejores-probioticos-flora-intestinal-reptiles", "mejores probioticos reptiles", "Mejores Probióticos Digestivos para Reptiles tras Antibióticos"],
  ["mejores-jeringas-alimentacion-asistida-reptiles", "jeringas papilla recuperacion reptiles", "Mejores Papillas de Recuperación (Carnivore/Herbivore Care) para Reptiles"],
  ["mejores-limpiadores-vapor-desinfectar-terrarios", "limpiador vapor desinfectar terrarios", "Mejores Limpiadores a Vapor para Desinfectar Terrarios sin Químicos"],
  ["mejores-basculas-control-peso-exoticos", "bascula peso reptiles exoticos", "Mejores Básculas de Gramaje para Detectar Pérdida de Peso en Reptiles"],
  ["mejores-cajas-cuarentena-serpientes-lagartos", "kit cuarentena reptiles comprar", "Mejores Kits de Cuarentena para Reptiles Recién Llegados"],
  ["mejores-filtros-aire-cuarto-reptiles", "purificador aire cuarto reptiles", "Mejores Purificadores de Aire HEPA para Habitaciones con Terrarios"],
  ["mejores-antiparasitarios-externos-acaros-reptiles", "mejor tratamiento acaros reptiles", "Mejores Productos Seguros contra Ácaros en Terrarios de Serpientes"],
  ["mejores-cremas-antisepticas-heridas-reptiles", "antiseptico heridas reptiles comprar", "Mejores Antisépticos Tópicos Seguros para Pequeñas Heridas en Reptiles"],
  ["mejores-lamparas-calor-recuperacion-enfermos", "lampara calor terrario hospital", "Mejores Lámparas y Termostatos para Terrario Hospital de Reptiles"],
  ["mejores-suplementos-calcio-liquido-emo", "calcio liquido reptiles emo", "Mejores Suplementos de Calcio Líquido de Alta Absorción para Reptiles"],
  ["mejores-kits-analisis-coprologico-reptiles", "kit analisis heces parasitos reptiles", "Mejores Kits de Recogida y Análisis Coprológico para Reptiles"],
];
for (const [sl, kw, ti] of SALUD_T) tryAdd("salud", "transactional", sl, kw, ti, { biome: "salud" });

// I) comportamiento (5 T)
const COMP_T = [
  ["mejores-accesorios-enriquecimiento-ambiental-reptiles", "enriquecimiento ambiental reptiles comprar", "Mejores Accesorios de Enriquecimiento Ambiental para Reptiles Activos"],
  ["mejores-hamacas-plataformas-trepa-reptiles", "mejores hamacas plataformas reptiles", "Mejores Hamacas, Puentes y Plataformas de Trepa Seguras para Terrarios"],
  ["mejores-vinilos-opacos-antiestres-terrario", "vinilos opacos laterales terrario", "Mejores Vinilos y Fondos Opacos para Reducir el Estrés por Reflejo"],
  ["mejores-parques-plegables-paseo-reptiles", "parque plegable reptiles interior", "Mejores Parques Plegables Seguros para Exploración Supervisada de Reptiles"],
  ["mejores-ganchos-serpientes-manejo-seguro", "mejores ganchos serpientes comprar", "Mejores Ganchos Herpetológicos para Entrenamiento por Target y Manejo"],
];
for (const [sl, kw, ti] of COMP_T) tryAdd("comportamiento", "transactional", sl, kw, ti, { biome: "comportamiento" });

// J) reproduccion (10 T)
const REPRO_T = [
  ["mejores-cajas-puesta-huevos-reptiles", "mejores cajas puesta huevos reptiles", "Mejores Cajas de Puesta para Geckos, Dragones Barbudos y Serpientes"],
  ["mejor-vermiculita-perlita-incubacion-reptiles", "vermiculita perlita incubar huevos reptiles", "Mejor Vermiculita y Perlita Hortícola para Incubación de Reptiles"],
  ["mejores-contenedores-incubacion-sin-contacto", "contenedores incubacion huevos reptiles", "Mejores Contenedores de Incubación con Rejilla Sin Contacto Directo"],
  ["mejores-ovoscopios-led-huevos-reptiles", "ovoscopio led huevos reptiles", "Mejores Ovoscopios LED Fríos para Revisar Fertilidad en Huevos de Reptiles"],
  ["mejores-termostatos-precisos-incubadoras", "termostato incubadora huevos reptiles", "Mejores Termostatos de Alta Precisión (±0,1 °C) para Incubadoras"],
  ["mejores-termohigrometros-incubadora-reptiles", "higrometro incubadora reptiles", "Mejores Termohigrómetros Calibrados para Controlar Incubación"],
  ["mejores-racks-crias-neonatos-reptiles", "racks crias neonatos reptiles", "Mejores Racks y Recintos de Crecimiento para Crías de Reptiles"],
  ["mejores-kits-sondas-sexado-serpientes", "sondas sexado serpientes comprar", "Mejores Kits de Sondas de Sexado con Punta Redondeada para Veterinarios"],
  ["mejores-cajas-brumacion-controlada-reptiles", "nevera brumacion reptiles comprar", "Mejores Vinotecas y Cámaras Térmicas para Brumación Controlada"],
  ["mejores-suplementos-hembras-gravidas-calcio", "suplemento calcio hembra reptil embarazada", "Mejores Suplementos de Calcio y Recuperación para Hembras Grávidas"],
];
for (const [sl, kw, ti] of REPRO_T) tryAdd("reproduccion", "transactional", sl, kw, ti, { biome: "reproduccion" });

// K) consejos (5 T)
const CONS_T = [
  ["mejores-medidores-consumo-electrico-terrarios", "medidor consumo electrico terrario", "Mejores Medidores de Consumo Eléctrico para Optimizar tus Terrarios"],
  ["mejores-regletas-proteccion-sobretension-terrario", "regleta proteccion sobretension terrarios", "Mejores Regletas con Protección y Temporizador para Cuartos de Reptiles"],
  ["mejores-bolsas-calor-heat-pack-envio-reptiles", "heat pack bolsas calor reptiles", "Mejores Bolsas de Calor (Heat Packs 40h/72h) para Emergencias y Viajes"],
  ["mejores-cajas-termicas-mudanza-reptiles", "caja termica transporte mudanza reptiles", "Mejores Cajas Isotérmicas para Mudanzas y Cortes de Luz en Invierno"],
  ["mejores-dispensadores-vacaciones-terrarios", "automatizar terrario vacaciones comprar", "Mejor Kit de Automatización para Dejar tu Terrario Seguro en Vacaciones"],
];
for (const [sl, kw, ti] of CONS_T) tryAdd("consejos", "transactional", sl, kw, ti, { biome: "consejos" });

// ============================================================================
// 2. FILL INFORMATIONAL TOPICS (800 UNIQUE EDUCATIONAL INTENTS — 0 NEW IMAGES)
// ============================================================================

// A) tipos-de-terrarios (50 I)
for (const s of SPECIES) {
  tryAdd("tipos-de-terrarios", "informational", `medidas-minimas-terrario-${s.id}`, `medidas minimas terrario ${s.name.toLowerCase()}`, `Medidas Mínimas del Terrario para ${s.name} (${s.size}): Cría vs Adulto`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}
const TERR_INFO_EXTRA = [
  ["pvc-vs-vidrio-vs-madera-terrarios", "terrario pvc vs vidrio vs madera", "Terrario de PVC vs Vidrio vs Madera: Retención Térmica y Humedad"],
  ["terrario-malla-vs-cristal-camaleones", "terrario malla vs cristal camaleones", "Terrario de Malla vs Cristal en Camaleones: Cuándo Usar Cada Uno"],
  ["terrario-horizontal-vs-vertical-eleccion", "terrario horizontal vs vertical reptiles", "Terrario Horizontal vs Vertical: Cómo Elegir Según la Biología del Reptil"],
  ["paludario-vs-terrario-tropical-diferencias", "paludario vs terrario tropical", "Paludario vs Terrario Tropical: Filtración, Drenaje y Especies Aptas"],
  ["terrario-cerrado-vs-mesa-tortugas", "terrario cerrado vs mesa tortugas", "Cámara Cerrada vs Mesa Abierta para Tortugas: Humedad y Piramidismo"],
  ["como-calcular-galones-litros-terrario", "como calcular litros galones terrario", "Cómo Calcular Litros y Galones Reales de un Terrario (Tabla Completa)"],
  ["grosor-vidrio-seguro-terrarios-grandes", "grosor vidrio terrario grande", "Qué Grosor de Vidrio Necesita un Terrario Grande para No Agrietarse"],
  ["apertura-frontal-vs-superior-estres-reptiles", "terrario apertura frontal vs superior", "Apertura Frontal vs Superior: Por Qué Reduce el Estrés Predatorio"],
  ["ventilacion-chimenea-terrarios-vidrio", "efecto chimenea ventilacion terrarios", "Ventilación por Efecto Chimenea en Terrarios: Física del Flujo de Aire"],
  ["cuanto-pesa-terrario-cristal-pvc-equipado", "peso terrario cristal pvc equipado", "Cuánto Pesa un Terrario Equipado con Sustrato y Drenaje (Guía de Carga)"],
  ["terrarios-exterior-clima-mediterraneo", "terrario exterior reptiles clima", "Cuándo Puede Vivir un Reptil en Terrario Exterior y Protecciones Clave"],
  ["errores-al-comprar-terrario-demasiado-pequeno", "errores tamano terrario reptiles", "Por Qué un Terrario Pequeño Impide el Gradiente Térmico en Reptiles"],
  ["terrarios-modulares-ampliables-crecimiento", "terrario modular crecimiento reptiles", "Cómo Planificar un Terrario Definitivo desde Cría sin Malgastar Dinero"],
  ["como-insonorizar-aislar-terrario-invierno", "aislar termicamente terrario invierno", "Cómo Aislar Térmicamente un Terrario de Cristal en Invierno sin Riesgos"],
  ["terrario-semiacuatico-proporcion-agua-tierra", "proporcion agua tierra acuaterrario", "Proporción Ideal de Agua y Zona Seca en Terrarios Semiacuáticos"],
  ["terrario-cuarentena-esteril-montaje", "como montar terrario cuarentena esteril", "Cómo Montar un Terrario de Cuarentena Estéril Paso a Paso"],
  ["terrario-hospital-reptiles-enfermos", "como preparar terrario hospital reptiles", "Cómo Preparar un Terrario Hospital para Reptiles en Recuperación"],
  ["distancia-seguridad-techo-malla-uvb", "distancia lampara uvb malla terrario", "Cuánto Bloquea la Malla Metálica del Terrario la Radiación UVB"],
];
for (const [sl, kw, ti] of TERR_INFO_EXTRA) tryAdd("tipos-de-terrarios", "informational", sl, kw, ti, { biome: "terrario" });

// B) equipamiento (55 I)
for (const s of SPECIES) {
  tryAdd("equipamiento", "informational", `guia-iluminacion-uvb-${s.id}`, `iluminacion uvb distancia ${s.name.toLowerCase()}`, `Iluminación UVB para ${s.name}: Porcentaje, Distancia y Zona de Ferguson`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}
const EQUIP_INFO_EXTRA = [
  ["zonas-de-ferguson-explicadas-reptiles", "zonas de ferguson uvb reptiles", "Zonas de Ferguson Explicadas: Tabla de Índice UV (UVI) por Especie"],
  ["diferencia-termostato-on-off-pulso-dimming", "termostato on off vs pulso vs dimming", "Termostato On/Off vs Pulso Proporcional vs Dimming: Cuál Usar en Cada Foco"],
  ["donde-colocar-sonda-termostato-terrario", "donde colocar sonda termostato terrario", "Dónde Colocar Exactamente la Sonda del Termostato para Evitar Quemaduras"],
  ["infrarrojo-a-b-c-calefaccion-reptiles", "infrarrojo ira irb irc reptiles", "Infrarrojo IRA, IRB e IRC en Reptiles: Por Qué el DHP y la Halógena Ganan"],
  ["por-que-no-usar-luz-roja-nocturna-reptiles", "luz roja nocturna reptiles mala", "Por Qué las Bombillas Rojas o Azules Nocturnas Dañan el Ritmo Circadiano"],
  ["por-que-piedras-calefactoras-son-peligrosas", "piedras calefactoras reptiles peligro", "Por Qué las Piedras Calefactoras Provocan Quemaduras Graves en Reptiles"],
  ["cada-cuanto-cambiar-tubo-uvb-t5-t8", "cada cuanto cambiar tubo uvb terrario", "Cada Cuánto Cambiar los Tubos UVB T5 y T8 Aunque Sigan Dando Luz"],
  ["como-calibrar-higrometro-prueba-sal", "como calibrar higrometro terrario sal", "Cómo Calibrar un Higrómetro de Terrario con la Prueba de la Sal (75% HR)"],
  ["como-medir-temperatura-superficial-vs-ambiental", "temperatura superficial vs ambiente terrario", "Temperatura Superficial vs Ambiental en Terrarios: Cómo Medir Ambas"],
  ["fotoperiodo-estacional-reptiles-horas-luz", "fotoperiodo horas luz terrario reptiles", "Fotoperiodo en Terrarios: Cuántas Horas de Luz Programar en Verano e Invierno"],
  ["como-evitar-cal-boquillas-sistema-lluvia", "evitar cal boquillas sistema lluvia terrario", "Cómo Evitar Obstrucciones por Cal en Sistemas de Lluvia para Terrarios"],
  ["como-instalar-panel-radiante-techo-pvc", "instalar panel radiante calor pvc", "Cómo Instalar un Panel Radiante de Calor en Terrarios de PVC con Seguridad"],
  ["diferencia-tubo-uvb-t5-ho-y-t8", "diferencia uvb t5 ho y t8 reptiles", "UVB T5 HO vs T8: Alcance Real, Eficiencia y Reflectores Comparados"],
  ["como-calcular-vatios-bombilla-calor-terrario", "cuantos vatios bombilla calor terrario", "Cómo Calcular los Vatios de Calefacción Según el Volumen del Terrario"],
  ["peligro-bombillas-uvb-espirales-compactas", "bombillas uvb compactas espirales peligro", "Bombillas UVB Compactas vs Tubos Lineales: Riesgos Oculares y Cobertura"],
  ["espectro-luz-visible-led-bienestar-reptiles", "luz visible led reptiles espectro", "Por Qué los Reptiles Necesitan Luz LED Visible Además del Tubo UVB"],
  ["como-hacer-caida-termica-nocturna-natural", "caida termica nocturna terrario reptiles", "Caída Térmica Nocturna en Reptiles: Beneficios Metabólicos y Límites Seguros"],
  ["mantenimiento-filtros-externos-acuaterrarios", "ciclo nitrogeno filtro tortugas agua", "Ciclado y Mantenimiento de Filtros Biológicos en Acuaterrarios de Tortugas"],
  ["seguridad-electrica-antihumedad-terrarios", "seguridad electrica terrario humedad", "Seguridad Eléctrica en Terrarios Húmedos: Bucles de Goteo y Protección IP"],
  ["como-usar-termometro-infrarrojo-emisividad", "como usar termometro laser terrario", "Cómo Usar un Termómetro Láser en Terrarios sin Errores de Reflejo en Vidrio"],
  ["ventilacion-forzada-extractores-terrarios-tropicales", "extractor ventilador terrario tropical", "Cuándo Usar Extractores de Aire en Terrarios Tropicales Sin Secar el Bioma"],
  ["consumo-electrico-real-terrario-al-mes", "cuanto consume electricidad un terrario", "Cuánto Consume un Terrario al Mes en kWh (Desértico vs Tropical)"],
  ["como-fijar-portalamparas-interior-terrario-pvc", "fijar portalamparas interior terrario pvc", "Cómo Fijar Lámparas Dentro de un Terrario de PVC con Jaula Protectora"],
];
for (const [sl, kw, ti] of EQUIP_INFO_EXTRA) tryAdd("equipamiento", "informational", sl, kw, ti, { biome: "equipamiento" });

// C) accesorios (45 I)
const ACC_INFO = [
  ["arena-calcica-peligro-impactacion-reptiles", "arena calcica peligrosa reptiles", "Por Qué la Arena Cálcica Causa Impactación Intestinal en Reptiles"],
  ["alfombra-reptil-carpet-bacterias-unas", "alfombra reptil carpet mala bacterias", "Por Qué las Alfombras Reptile Carpet Acumulan Bacterias y Enganchan Uñas"],
  ["viruta-pino-cedro-toxica-reptiles", "viruta pino cedro toxica reptiles", "Maderas y Virutas Tóxicas para Reptiles: Fenoles en Pino y Cedro"],
  ["como-preparar-mezcla-tierra-arena-70-30", "mezcla tierra organica arena 70 30 reptiles", "Cómo Hacer la Mezcla 70% Tierra Orgánica + 30% Arena Lavada para Reptiles"],
  ["como-hidratar-desinfectar-fibra-coco", "como preparar fibra de coco terrario", "Cómo Hidratar, Secar y Almacenar Bloques de Fibra de Coco sin Moho"],
  ["como-esterilizar-ramas-piedras-bosque-terrario", "como desinfectar ramas piedras terrario", "Cómo Esterilizar Ramas, Corteza y Rocas Naturales para el Terrario"],
  ["rocas-seguras-vs-peligrosas-terrarios", "que piedras no meter terrario reptiles", "Piedras Seguras vs Peligrosas en Terrarios: Por Qué Nunca Hervir Rocas"],
  ["como-montar-cueva-humeda-perfecta-muda", "como hacer cueva humeda reptiles muda", "Cómo Montar una Cueva Húmeda Perfecta para Evitar Retención de Muda"],
  ["musgo-sphagnum-vs-fibra-coco-cueva-humeda", "musgo sphagnum vs fibra coco terrario", "Musgo Sphagnum vs Fibra de Coco en Refugios Húmedos: Pros y Riesgos"],
  ["profundidad-sustrato-reptiles-excavadores", "cuantos centimetros sustrato terrario", "Profundidad Ideal de Sustrato para Reptiles Excavadores y Bioactivos"],
  ["hojarasca-seca-segura-terrarios-bioactivos", "hojas secas seguras terrario bioactivo", "Hojas Secas Seguras para Terrarios (Roble, Magnolia, Catappa) y Cómo Tratarlas"],
  ["corcho-natural-alcornoque-usos-terrario", "corcho natural alcornoque terrario", "Corteza de Alcornoque en Terrarios: Resistencia a Humedad y Refugios"],
  ["ramas-seguras-para-reptiles-lista-maderas", "maderas ramas seguras reptiles lista", "Lista de Maderas y Ramas Seguras para Terrarios (Vid, Corcho, Roble, Manzano)"],
];
for (const [sl, kw, ti] of ACC_INFO) tryAdd("accesorios", "informational", sl, kw, ti, { biome: "accesorios" });
for (const s of SPECIES) {
  tryAdd("accesorios", "informational", `sustratos-prohibidos-y-seguros-${s.id}`, `sustrato prohibido seguro ${s.name.toLowerCase()}`, `Sustratos Seguros y Prohibidos para ${s.name}: Guía de Impactación Cero`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}

// D) disenos (85 I): bioactive blueprints per species + DIY engineering guides
for (const s of SPECIES) {
  tryAdd("disenos", "informational", `como-montar-terrario-bioactivo-${s.id}`, `terrario bioactivo para ${s.name.toLowerCase()}`, `Cómo Montar un Terrario Bioactivo para ${s.name}: Drenaje, Suelo y Microfauna`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  tryAdd("disenos", "informational", `decoracion-naturalista-terrario-${s.id}`, `decoracion terrario ${s.name.toLowerCase()}`, `Diseño Naturalista del Terrario para ${s.name}: Zonas de Escala y Refugio`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}
const DISENO_EXTRA = [
  ["capa-drenaje-terrario-bioactivo-arlita", "capa drenaje terrario bioactivo arlita", "Capa de Drenaje en Terrarios Bioactivos: Arlita, Malla y Tubo de Sifonado"],
  ["como-crear-fondo-3d-espuma-poliuretano-terrario", "como hacer fondo 3d espuma poliuretano terrario", "Cómo Hacer un Fondo 3D con Espuma de Poliuretano y Silicona Neutra"],
  ["silicona-segura-acuarios-terrarios-antimoho", "que silicona usar terrario reptiles", "Qué Silicona Es 100% Segura para Reptiles (Sin Fungicidas) y Tiempo de Curado"],
  ["como-impermeabilizar-terrario-madera-resina-epoxi", "impermeabilizar terrario madera resina epoxi", "Cómo Impermeabilizar un Terrario de Madera con Resina Epoxi Alimentaria"],
  ["madera-osb-vs-contrachapado-marino-terrarios", "madera osb vs contrachapado terrario", "Madera OSB vs Contrachapado Fenólico en Terrarios DIY: Durabilidad"],
  ["isopodos-colembolos-equipo-limpieza-bioactivo", "isopodos colembolos terrario bioactivo", "Isópodos y Colémbolos: Cómo Elegir la Microfauna Según Humedad del Terrario"],
  ["como-ciclar-terrario-bioactivo-antes-reptil", "cuanto tiempo ciclar terrario bioactivo", "Cuánto Tiempo Ciclar un Terrario Bioactivo Antes de Introducir el Reptil"],
  ["plantas-toxicas-prohibidas-terrarios-reptiles", "plantas toxicas prohibidas terrarios reptiles", "Plantas Tóxicas Prohibidas en Terrarios de Reptiles Herbívoros e Insectívoros"],
  ["como-cuarentenar-plantas-vivero-para-terrario", "como limpiar plantas vivero terrario", "Cómo Limpiar y Cuarentenar Plantas de Vivero sin Pesticidas para Terrarios"],
  ["musgo-vivo-terrarios-como-mantenerlo-verde", "como mantener musgo vivo terrario", "Cómo Mantener Musgo Vivo Verde en Terrarios Tropicales sin Pudrición"],
  ["moho-blanco-terrario-bioactivo-solucion", "moho blanco terrario bioactivo nuevo", "Moho Blanco en un Terrario Bioactivo Nuevo: Por Qué Aparece y Cómo Actuar"],
  ["como-construir-retes-stack-varanos-lagartos", "como hacer retes stack reptiles", "Cómo Construir una Pila de Retes (Retes Stack) para Gradiente Térmico Vertical"],
  ["terrario-bioactivo-arido-desertico-guia", "como hacer terrario bioactivo desertico", "Cómo Funciona un Terrario Bioactivo Árido: Escarabajos, Bolsas de Humedad y Suelo"],
  ["como-disenar-gradiente-termico-terrario-largo", "como crear gradiente termico terrario", "Cómo Diseñar un Gradiente Térmico Perfecto de 10 °C en Terrarios Largos"],
  ["como-integrar-cascada-sin-bacterias-terrario", "mantenimiento cascada terrario bacterias", "Riesgos Higiénicos de las Cascadas en Terrarios y Cómo Mantenerlas Limpias"],
  ["como-ocultar-cables-sondas-terrario-estetico", "ocultar cables sondas terrario", "Cómo Ocultar Cables, Sondas y Boquillas en un Terrario Naturalista"],
  ["construir-mesa-abierta-madera-tortugas", "como hacer mesa tortuga madera", "Planos y Materiales para Construir una Mesa de Madera para Tortugas"],
  ["pothos-bromelias-helechos-cuidados-terrario", "mejores plantas faciles terrario tropical", "Pothos, Bromelias, Ficus y Helechos: Guía de Cultivo Dentro de Terrarios"],
  ["suculentas-seguras-terrarios-aridos-sin-espinas", "suculentas seguras terrario desertico", "Suculentas Sin Espinas Seguras para Terrarios Áridos (Aloe, Haworthia, Echeveria)"],
  ["control-mosquitos-sustrato-sciaridos-terrario", "mosquitos sustrato terrario bioactivo", "Mosquitos del Sustrato (Sciáridos) en Terrarios Bioactivos: Control Natural"],
  ["como-renovar-sustrato-terrario-bioactivo", "cuando cambiar sustrato terrario bioactivo", "Cada Cuánto Renovar Nutrientes y Hojarasca en un Terrario Bioactivo Maduro"],
];
for (const [sl, kw, ti] of DISENO_EXTRA) tryAdd("disenos", "informational", sl, kw, ti, { biome: "bioactivo" });

// E) cuidados (150 I): master species care guides + temperature + humidity + shedding + brumation per species
const CARE_ANGLES_I = [
  (s) => [`ficha-cuidados-${s.id}`, `cuidados ${s.name.toLowerCase()} ficha completa`, `Cuidados del ${s.name} (${s.sci}): Ficha Técnica de Parámetros Reales`],
  (s) => [`temperatura-humedad-${s.id}`, `temperatura y humedad ${s.name.toLowerCase()}`, `Temperatura y Humedad para ${s.name}: Gradiente Día (${s.basking}) y Noche (${s.night})`],
  (s) => [`muda-de-piel-${s.id}`, `muda de piel ${s.name.toLowerCase()}`, `Muda de Piel en ${s.name}: Frecuencia Normal y Cómo Evitar Retenciones`],
  (s) => [`brumacion-invierno-${s.id}`, `brumacion hibernacion ${s.name.toLowerCase()}`, `Brumación e Invierno en ${s.name}: Cuándo Es Segura y Cómo Prepararla`],
  (s) => [`cuidados-cria-bebe-${s.id}`, `cuidados ${s.name.toLowerCase()} bebe cria`, `Cuidados de ${s.name} Bebé y Juvenil: Primeros 6 Meses Paso a Paso`],
];
for (const fn of CARE_ANGLES_I) {
  for (const s of SPECIES) {
    const [sl, kw, ti] = fn(s);
    tryAdd("cuidados", "informational", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  }
}

// F) nutricion (135 I): diet + calcium/D3 schedule + food lists + feeding frequency per species + feeder insect guides
const NUTRI_ANGLES_I = [
  (s) => [`que-come-${s.id}-dieta`, `que come ${s.name.toLowerCase()} dieta`, `Qué Come el ${s.name}: Tabla Completa de Alimentos, Frecuencia y Raciones`],
  (s) => [`calendario-calcio-vitaminas-${s.id}`, `calcio y d3 ${s.name.toLowerCase()} frecuencia`, `Calendario de Calcio, Vitamina D3 y Multivitamínicos para ${s.name}`],
  (s) => [`alimentos-toxicos-prohibidos-${s.id}`, `alimentos prohibidos toxicos ${s.name.toLowerCase()}`, `Alimentos Prohibidos y Tóxicos para ${s.name}: Lista de Seguridad`],
  (s) => [`frecuencia-alimentacion-edad-${s.id}`, `cada cuanto come ${s.name.toLowerCase()}`, `Cada Cuánto Come un ${s.name} Según Edad (Cría, Juvenil y Adulto)`],
];
for (const fn of NUTRI_ANGLES_I) {
  for (const s of SPECIES) {
    const [sl, kw, ti] = fn(s);
    tryAdd("nutricion", "informational", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  }
}
const NUTRI_EXTRA = [
  ["gut-loading-insectos-alimento-vivo-guia", "que es gut loading insectos reptiles", "Gut-Loading de Insectos: Cómo Cargar de Nutrientes a Grillos y Blapticas"],
  ["cucaracha-dubia-vs-grillo-valor-nutricional", "blaptica dubia vs grillo reptiles", "Blaptica Dubia vs Grillo: Proteína, Quitina, Ratio Ca:P y Facilidad de Cría"],
  ["tenebrios-zophobas-riesgos-frecuencia-reptiles", "tenebrios zophobas reptiles grasa", "Tenebrios y Zophobas en Reptiles: Por Qué Deben Ser Solo Premio Ocasional"],
  ["larva-mosca-soldado-negra-calcio-natural", "larva mosca soldado negra reptiles calcio", "Larvas de Mosca Soldado Negra (BSFL): El Insecto Rico en Calcio Natural"],
  ["gusano-seda-reptiles-beneficios-nutricionales", "gusanos de seda reptiles nutricion", "Gusanos de Seda para Reptiles: Humedad, Proteína y Enzima Serrapeptasa"],
  ["como-descongelar-ratones-ratas-serpientes", "como descongelar ratones serpientes", "Cómo Descongelar y Calentar Presas para Serpientes de Forma Segura"],
  ["tabla-ratio-calcio-fosforo-vegetales-reptiles", "tabla ratio calcio fosforo verduras reptiles", "Tabla de Ratio Calcio:Fósforo en Verduras y Hojas para Reptiles Herbívoros"],
];
for (const [sl, kw, ti] of NUTRI_EXTRA) tryAdd("nutricion", "informational", sl, kw, ti, { biome: "nutricion" });

// G) salud (105 I): diseases, symptoms, prevention per species & clinical topics
const SALUD_ANGLES_I = [
  (s) => [`enfermedades-comunes-${s.id}`, `enfermedades comunes ${s.name.toLowerCase()}`, `Enfermedades Comunes del ${s.name}: Síntomas de Alerta y Prevención`],
  (s) => [`problemas-muda-retencion-${s.id}`, `retencion de muda ${s.name.toLowerCase()}`, `Retención de Muda (Disecdisis) en ${s.name}: Causas y Primeros Auxilios`],
  (s) => [`infeccion-respiratoria-${s.id}`, `infeccion respiratoria ${s.name.toLowerCase()}`, `Infección Respiratoria en ${s.name}: Señales Tempranas y Ajuste Climático`],
];
for (const fn of SALUD_ANGLES_I) {
  for (const s of SPECIES) {
    const [sl, kw, ti] = fn(s);
    tryAdd("salud", "informational", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  }
}
const SALUD_EXTRA = [
  ["enfermedad-metabolica-osea-emo-reptiles", "enfermedad metabolica osea emo reptiles", "Enfermedad Metabólica Ósea (EMO) en Reptiles: Causas, Signos y Prevención"],
  ["estomatitis-infecciosa-boca-podrida-reptiles", "estomatitis boca podrida reptiles", "Estomatitis Infecciosa en Reptiles: Cómo Detectarla a Tiempo"],
  ["acaros-serpientes-lagartos-ciclo-erradicacion", "acaros en serpientes reptiles eliminar", "Ácaros en Serpientes y Lagartos (Ophionyssus): Ciclo y Erradicación Segura"],
  ["impactacion-intestinal-reptiles-sintomas-prevencion", "impactacion intestinal reptiles sintomas", "Impactación Intestinal en Reptiles: Causas Reales, Señales y Prevención"],
  ["piramidismo-caparazon-tortugas-causas-humedad", "piramidismo tortugas causas humedad", "Piramidismo en Tortugas Terrestres: El Papel Real de la Humedad y la Dieta"],
  ["quemaduras-termicas-reptiles-prevencion-tratamiento", "quemaduras termicas reptiles terrario", "Quemaduras Térmicas en Reptiles: Causas de Equipo y Primeros Auxilios"],
  ["parasitos-internos-coccidios-criptosporidio-reptiles", "parasitos internos coccidios reptiles", "Parásitos Internos en Reptiles: Coccidios, Oxiuros y Protocolo Coprológico"],
  ["deshidratacion-reptiles-signos-rehidratacion", "sintomas deshidratacion reptiles", "Cómo Detectar Deshidratación en Reptiles y Protocolo Seguro de Baños"],
  ["prolapso-cloacal-reptiles-urgencia-veterinaria", "prolapso cloacal reptiles que hacer", "Prolapso Cloacal en Reptiles: Medidas de Urgencia Camino al Veterinario"],
];
for (const [sl, kw, ti] of SALUD_EXTRA) tryAdd("salud", "informational", sl, kw, ti, { biome: "salud" });

// H) comportamiento (70 I)
const COMP_ANGLES_I = [
  (s) => [`lenguaje-corporal-comportamiento-${s.id}`, `lenguaje corporal comportamiento ${s.name.toLowerCase()}`, `Lenguaje Corporal del ${s.name}: Señales de Calma, Estrés y Defensa`],
  (s) => [`como-manipular-socializar-${s.id}`, `como agarrar manipular ${s.name.toLowerCase()}`, `Cómo Manipular y Ganar Confianza con un ${s.name} sin Causar Estrés`],
];
for (const fn of COMP_ANGLES_I) {
  for (const s of SPECIES) {
    const [sl, kw, ti] = fn(s);
    tryAdd("comportamiento", "informational", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  }
}
const COMP_EXTRA = [
  ["glass-surfing-reptil-rasca-cristal-causas", "glass surfing reptil rasca vidrio", "Glass Surfing en Reptiles: Por Qué Rasca el Cristal del Terrario y Soluciones"],
  ["autotomia-perdida-cola-geckos-lagartos", "perdida cola gecko lagarto autotomia", "Autotomía (Pérdida de Cola) en Geckos y Lagartos: Cuidados y Regeneración"],
  ["entrenamiento-target-training-serpientes-lagartos", "target training entrenamiento reptiles", "Entrenamiento por Target en Serpientes y Lagartos: Evita Mordidas por Comida"],
  ["termorregulacion-conductual-boca-abierta-gaping", "por que reptil abre boca calor", "Por Qué Tu Reptil Abre la Boca Bajo el Foco (Gaping) vs Signo Respiratorio"],
  ["estivacion-y-letargo-estacional-reptiles", "estivacion letargo verano reptiles", "Estivación y Letargo Estacional en Reptiles: Diferencias con Enfermedad"],
  ["por-que-no-juntar-dos-reptiles-mismo-terrario", "convivencia dos reptiles mismo terrario", "Por Qué la Cohabitación de Reptiles Suele Fallar (Dominancia Silenciosa)"],
];
for (const [sl, kw, ti] of COMP_EXTRA) tryAdd("comportamiento", "informational", sl, kw, ti, { biome: "comportamiento" });

// I) reproduccion (60 I)
const REPRO_ANGLES_I = [
  (s) => [`como-sexar-macho-hembra-${s.id}`, `como saber macho hembra ${s.name.toLowerCase()}`, `Cómo Sexar un ${s.name}: Diferencias entre Macho y Hembra con Seguridad`],
  (s) => [`incubacion-huevos-temperatura-${s.id}`, `incubacion huevos ${s.name.toLowerCase()}`, `Incubación de Huevos de ${s.name}: Temperatura, Humedad y Días de Eclosión`],
];
for (const fn of REPRO_ANGLES_I) {
  for (const s of SPECIES) {
    const [sl, kw, ti] = fn(s);
    tryAdd("reproduccion", "informational", sl, kw, ti, { speciesId: s.id, speciesName: s.name, biome: s.biome });
  }
}

// J) consejos (45 I)
const CONS_EXTRA = [
  ["que-hacer-corte-de-luz-terrario-invierno", "corte de luz terrario reptiles invierno", "Qué Hacer si Hay un Corte de Luz con Reptiles en Invierno (Plan de Emergencia)"],
  ["como-enfriar-terrario-ola-de-calor-verano", "como bajar temperatura terrario verano", "Cómo Bajar la Temperatura de un Terrario en Olas de Calor sin Estrés"],
  ["como-mudarse-viajar-con-reptiles-coche", "como viajar mudanza reptiles coche", "Cómo Trasladar Reptiles en Coche o Mudanza Manteniendo la Temperatura"],
  ["como-dejar-reptiles-vacaciones-sin-riesgos", "dejar reptiles vacaciones cuantos dias", "Cómo Dejar Tus Reptiles Seguros en Vacaciones: Automatización y Cuidador"],
  ["coste-real-mantener-reptil-primer-ano", "cuanto cuesta mantener un reptil", "Cuánto Cuesta Mantener un Reptil el Primer Año: Equipo, Luz y Comida"],
  ["mejores-reptiles-principiantes-espacios-pequenos", "mejores reptiles para principiantes casa", "Mejores Reptiles para Principiantes: Comparativa de Espacio, Vida y Cuidados"],
  ["errores-principiantes-primer-terrario-reptiles", "errores comunes primer terrario reptiles", "12 Errores Caros al Montar Tu Primer Terrario (y Cómo Evitarlos)"],
  ["documentacion-cites-facturas-legales-reptiles", "documentacion cites legal reptiles espana", "Documentación CITES y Facturas de Cría en Cautividad: Guía Legal Básica"],
  ["diferencia-reptil-criado-cautiverio-vs-captura", "reptil nacido cautiverio nc vs captura", "Nacido en Cautividad (NC) vs Captura (WC): Salud, Ética y Parásitos"],
  ["como-elegir-veterinario-exoticos-antes-comprar", "como elegir veterinario exoticos reptiles", "Cómo Elegir un Veterinario de Exóticos Antes de Adoptar un Reptil"],
  ["como-limpiar-cristales-terrario-sin-cal-toxicos", "como limpiar cristales terrario cal", "Cómo Quitar Manchas de Cal del Cristal del Terrario sin Productos Tóxicos"],
  ["como-eliminar-mal-olor-terrario-reptiles", "como quitar mal olor terrario reptiles", "Por Qué Huele Mal un Terrario y Cómo Solucionarlo de Forma Higiénica"],
  ["como-llevar-registro-peso-mudas-alimentacion", "registro control peso mudas reptiles", "Cómo Llevar una Ficha de Seguimiento de Peso, Mudas y Comidas de tu Reptil"],
];
for (const [sl, kw, ti] of CONS_EXTRA) tryAdd("consejos", "informational", sl, kw, ti, { biome: "consejos" });
for (const s of SPECIES) {
  tryAdd("consejos", "informational", `errores-comunes-cuidar-${s.id}`, `errores comunes cuidar ${s.name.toLowerCase()}`, `Errores Más Frecuentes al Cuidar un ${s.name} y Cómo Corregirlos Hoy`, { speciesId: s.id, speciesName: s.name, biome: s.biome });
}

// Verify exact quota fulfillment for every single category
let totalT = 0;
let totalI = 0;
for (const [cat, q] of Object.entries(QUOTAS)) {
  const gotT = buckets[cat].T.length;
  const gotI = buckets[cat].I.length;
  totalT += gotT;
  totalI += gotI;
  if (gotT !== q.T || gotI !== q.I) {
    throw new Error(`Quota mismatch in ${cat}: expected T=${q.T}, I=${q.I}; got T=${gotT}, I=${gotI}`);
  }
}
console.log(`✓ Exact quotas verified: ${totalT} transactional + ${totalI} informational = ${totalT + totalI} new items (0% WP overlap).`);

// ============================================================================
// 3. MARK EXACTLY 20 FLAGSHIP TRANSACTIONAL ARTICLES WITH requiresImage: true
// ============================================================================
let imgTotal = 0;
const imgItems = [];
for (const [cat, q] of Object.entries(QUOTAS)) {
  if (q.img > 0) {
    const candidates = buckets[cat].T;
    let picked = 0;
    for (const item of candidates) {
      if (picked >= q.img) break;
      if (item.imageSubject) {
        item.requiresImage = true;
        picked++;
        imgTotal++;
        imgItems.push(item);
      }
    }
    if (picked < q.img) {
      for (const item of candidates) {
        if (picked >= q.img) break;
        if (!item.requiresImage) {
          item.requiresImage = true;
          item.imageSubject = `modern realistic reptile terrarium equipment setup for ${item.primaryKeyword}`;
          item.imageAltBase = `${item.suggestedTitle}`;
          picked++;
          imgTotal++;
          imgItems.push(item);
        }
      }
    }
  }
}
if (imgTotal !== 20) throw new Error(`Expected exactly 20 requiresImage items, got ${imgTotal}`);
console.log(`✓ Flagged exactly ${imgTotal} flagship transactional items with requiresImage: true.`);

// ============================================================================
// 4. ALLOCATE DAY-1 INITIAL WAVE (20% = 320: 160T [incl. all 20 with images] + 160I)
//    AND 80% DRIP VAULT (1,280: 640T + 640I at 160/month = 5-6/day Round-Robin)
// ============================================================================
const day1T = [...imgItems];
const day1Set = new Set(day1T.map((x) => x.slug));

// Round-robin fill remaining 140 transactional for Day 1 across all categories
const catList = Object.keys(QUOTAS);
const remTByCat = Object.fromEntries(catList.map((c) => [c, buckets[c].T.filter((x) => !day1Set.has(x.slug))]));
while (day1T.length < 160) {
  let progressed = false;
  for (const c of catList) {
    if (day1T.length >= 160) break;
    const next = remTByCat[c].shift();
    if (next) {
      day1T.push(next);
      day1Set.add(next.slug);
      progressed = true;
    }
  }
  if (!progressed) break;
}

// Round-robin fill 160 informational for Day 1 across all categories
const day1I = [];
const remIByCat = Object.fromEntries(catList.map((c) => [c, [...buckets[c].I]]));
while (day1I.length < 160) {
  let progressed = false;
  for (const c of catList) {
    if (day1I.length >= 160) break;
    const next = remIByCat[c].shift();
    if (next) {
      day1I.push(next);
      progressed = true;
    }
  }
  if (!progressed) break;
}

for (const item of [...day1T, ...day1I]) {
  item.seoStatus = "indexed";
  item.releaseAt = LAUNCH_DATE;
}

// Interleave remaining 640T and 640I in strict Round-Robin across categories & types
const vaultT = [];
while (true) {
  let progressed = false;
  for (const c of catList) {
    const next = remTByCat[c].shift();
    if (next) {
      vaultT.push(next);
      progressed = true;
    }
  }
  if (!progressed) break;
}

const vaultI = [];
while (true) {
  let progressed = false;
  for (const c of catList) {
    const next = remIByCat[c].shift();
    if (next) {
      vaultI.push(next);
      progressed = true;
    }
  }
  if (!progressed) break;
}

if (vaultT.length !== 640 || vaultI.length !== 640) {
  throw new Error(`Vault split error: T=${vaultT.length}, I=${vaultI.length}`);
}

const vaultQueue = [];
for (let i = 0; i < 640; i++) {
  vaultQueue.push(vaultT[i]);
  vaultQueue.push(vaultI[i]);
}

// Assign uniform daily dates: 240 days (8 cycles of 30 days = 160/month: days 1..20 -> 5/day, days 21..30 -> 6/day = 160 exact!)
const startMs = Date.parse(`${LAUNCH_DATE}T12:00:00Z`);
let cursor = 0;
for (let dayOffset = 1; dayOffset <= 240; dayOffset++) {
  const d = new Date(startMs + dayOffset * 86400 * 1000);
  const iso = d.toISOString().slice(0, 10);
  const dayInCycle = (dayOffset - 1) % 30;
  const dailyQuota = dayInCycle % 3 === 2 ? 6 : 5; // evenly spreads 10 six-article days & 20 five-article days = 160/30d!
  for (let k = 0; k < dailyQuota && cursor < vaultQueue.length; k++) {
    const item = vaultQueue[cursor++];
    item.seoStatus = "vault";
    item.releaseAt = iso;
  }
}

if (cursor !== 1280) {
  throw new Error(`Expected 1280 scheduled vault items, assigned ${cursor}`);
}

// Final ordered plan: 20 requiresImage first -> remaining 300 Day-1 indexed -> 1,280 vault in releaseAt order
const restDay1 = [...day1T.slice(20), ...day1I];
const fullPlan = [...imgItems, ...restDay1, ...vaultQueue].map((item, idx) => ({
  order: idx + 1,
  ...item,
}));

// Write JSONL (1 object per line)
fs.writeFileSync(OUT_PLAN, fullPlan.map((x) => JSON.stringify(x)).join("\n") + "\n");

const byStatus = {
  total: fullPlan.length,
  transactional: fullPlan.filter((x) => x.type === "transactional").length,
  informational: fullPlan.filter((x) => x.type === "informational").length,
  requiresImage: fullPlan.filter((x) => x.requiresImage).length,
  day1Indexed: fullPlan.filter((x) => x.seoStatus === "indexed").length,
  vaultScheduled: fullPlan.filter((x) => x.seoStatus === "vault").length,
  firstVaultDate: vaultQueue[0].releaseAt,
  lastVaultDate: vaultQueue[vaultQueue.length - 1].releaseAt,
};
console.log("✓ Wrote data/seo-plan.json (JSONL):", byStatus);
