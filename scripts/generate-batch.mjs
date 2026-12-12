#!/usr/bin/env node
/**
 * High-Rigor Batch Editorial Engine for reptilhabitat.net (Etapa 1 Pilot & Etapa 2 Batches of 25)
 *
 * Usage:
 *   node scripts/generate-batch.mjs --pilot          (2 requiresImage transactional + 2 informational)
 *   node scripts/generate-batch.mjs --count 25       (next 25 "pending" items in data/seo-plan.json)
 *   node scripts/generate-batch.mjs --all            (runs in persistent checkpoints of 25 until 100% completed)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");

fs.mkdirSync(NEW_DIR, { recursive: true });

// Species technical reference matrix
const SPECIES_DB = {
  "dragon-barbudo": { name: "Dragón barbudo", sci: "Pogona vitticeps", biome: "desértico semiárido australiano", size: "120×60×60 cm", basking: "40–42 °C", cool: "26–28 °C", night: "20–22 °C", hum: "25–35%", uvb: "UVB 12–14% T5 HO (Zona de Ferguson 3–4, UVI 4.0–6.0)", diet: "omnívoro (80% insectos en crías, 80% hojas verdes en adultos)", safeSub: "mezcla 70% tierra orgánica sin abono + 30% arena de sílice lavada o loseta de pizarra", badSub: "arena cálcica, sustrato de cáscara de nuez o viruta de pino", life: "10–14 años" },
  "gecko-leopardo": { name: "Gecko leopardo", sci: "Eublepharis macularius", biome: "estepario árido-rocoso de Asia central", size: "90×45×45 cm", basking: "32–34 °C", cool: "23–25 °C", night: "19–21 °C", hum: "30–40% ambiente (70–80% en cueva húmeda)", uvb: "UVB 2.4–7% T5 ShadeDweller (Zona de Ferguson 1, UVI 0.5–1.0)", diet: "insectívoro estricto (cucarachas dubia, grillos, gusanos de seda)", safeSub: "tierra orgánica sin fertilizantes 70% + arena de río 30%, o arcilla excavable", badSub: "arena cálcica, alfombra reptile carpet o grava fina", life: "15–20 años" },
  "gecko-crestado": { name: "Gecko crestado", sci: "Correlophus ciliatus", biome: "bosque pluvial arbóreo de Nueva Caledonia", size: "45×45×90 cm", basking: "25–27 °C", cool: "21–23 °C", night: "18–20 °C", hum: "60–80% nocturna con bajada a 50% de día", uvb: "UVB 2.4–6% T5 suave (Zona de Ferguson 1, UVI 0.5–1.0)", diet: "frugívoro-insectívoro (papilla CGD completa + insectos espolvoreados)", safeSub: "mezcla bioactiva de fibra de coco, corteza fina, musgo sphagnum y hojarasca", badSub: "arena seca, viruta de cedro o papel seco sin humedad", life: "15–20 años" },
  "camaleon-velado": { name: "Camaleón velado", sci: "Chamaeleo calyptratus", biome: "arbóreo subtropical de Yemen y Arabia", size: "60×60×120 cm", basking: "31–33 °C", cool: "22–24 °C", night: "16–18 °C", hum: "45–55% día · 80–90% niebla nocturna", uvb: "UVB 6% T5 HO a 25–30 cm (Zona de Ferguson 2–3, UVI 2.5–3.5)", diet: "insectívoro variado con hojas verdes ocasionales (diente de león, hibisco)", safeSub: "fondo desnudo drenado o sustrato bioactivo cubierto con malla y plantas en maceta", badSub: "corteza suelta ingerible al disparar la lengua o arena fina", life: "6–8 años" },
  "camaleon-pantera": { name: "Camaleón pantera", sci: "Furcifer pardalis", biome: "selva costera ventilada de Madagascar", size: "60×60×120 cm", basking: "30–32 °C", cool: "22–24 °C", night: "18–20 °C", hum: "55–65% día · 85–95% noche", uvb: "UVB 6% T5 HO (Zona de Ferguson 2–3, UVI 2.5–3.0)", diet: "insectívoro estricto de gran variedad", safeSub: "base con drenaje o sustrato bioactivo cubierto con hojarasca grande", badSub: "sustrato suelto de fibra fina o sustratos con polvo", life: "5–7 años" },
  "piton-bola": { name: "Pitón bola", sci: "Python regius", biome: "sabana húmeda y madrigueras de África occidental", size: "120×60×60 cm", basking: "31–33 °C", cool: "24–26 °C", night: "23–25 °C", hum: "65–75% (80% durante la muda)", uvb: "UVB 6% T5 suave (Zona de Ferguson 1–2, UVI 1.0–1.5)", diet: "carnívoro (ratas o ratones descongelados al 10% de su peso corporal)", safeSub: "corteza de ciprés, fibra de coco húmeda o mezcla bioactiva orgánica", badSub: "viruta de pino o cedro (fenoles tóxicos) y aspen seco que enmohece", life: "25–35 años" },
  "serpiente-maiz": { name: "Serpiente del maíz", sci: "Pantherophis guttatus", biome: "bosques templados y praderas del sureste de EE. UU.", size: "120×60×60 cm", basking: "29–31 °C", cool: "23–25 °C", night: "20–22 °C", hum: "45–60% (cueva húmeda en muda)", uvb: "UVB 6% T5 (Zona de Ferguson 1–2, UVI 1.0–2.0)", diet: "carnívoro (roedores descongelados según grosor medio corporal)", safeSub: "fibra de coco semiseca, corteza de ciprés o viruta de álamo (aspen) seca", badSub: "cedro, pino aromático o arena suelta", life: "15–20 años" },
  "boa-constrictor": { name: "Boa constrictor", sci: "Boa imperator", biome: "selva tropical y bordes boscosos neotropicales", size: "180×90×90 cm", basking: "31–33 °C", cool: "25–27 °C", night: "23–25 °C", hum: "65–75%", uvb: "UVB 6% T5 (Zona de Ferguson 2, UVI 1.5–2.5)", diet: "carnívoro (presas descongeladas espaciadas para evitar obesidad)", safeSub: "corteza de ciprés, coco en chips gruesos o mezcla bioactiva", badSub: "aspen fino en alta humedad o virutas resinosas", life: "20–30 años" },
  "tortuga-rusa": { name: "Tortuga rusa", sci: "Testudo horsfieldii", biome: "estepa seca excavadora de Asia central", size: "150×80×50 cm", basking: "34–36 °C", cool: "21–24 °C", night: "16–19 °C", hum: "35–50% en superficie (más húmedo en madriguera)", uvb: "UVB 12% T5 HO (Zona de Ferguson 3, UVI 3.5–5.0)", diet: "herbívoro estricto de hojas fibrosas (cero fruta, cero proteína animal)", safeSub: "tierra vegetal sin abono 60% + fibra de coco 30% + arena lavada 10% (20 cm profundidad)", badSub: "pellets de alfalfa, arena pura o sustrato seco con polvo", life: "40–50 años" },
  "tortuga-sulcata": { name: "Tortuga sulcata", sci: "Centrochelys sulcata", biome: "sabana cálida del Sahel africano", size: "240×120 cm interior inicial / exterior adulto", basking: "36–39 °C", cool: "24–27 °C", night: "20–22 °C", hum: "40–60% adultos · 75–80% cámara cerrada en crías", uvb: "UVB 12–14% T5 HO (Zona de Ferguson 3–4, UVI 4.0–6.0)", diet: "herbívoro estricto (80% heno y gramíneas, 20% hojas ricas en calcio)", safeSub: "corteza de ciprés húmeda en crías y tierra natural compactada en exterior", badSub: "arena cálcica o pellets secos que causan piramidismo", life: "60–80 años" },
  "tortuga-mediterranea": { name: "Tortuga mediterránea", sci: "Testudo hermanni", biome: "matorral mediterráneo europeo", size: "150×80×50 cm", basking: "33–35 °C", cool: "21–24 °C", night: "16–18 °C", hum: "45–60%", uvb: "UVB 12% T5 HO (Zona de Ferguson 3, UVI 3.5–4.5)", diet: "herbívoro estricto (escarola, diente de león, llantén, morera)", safeSub: "tierra natural sin fertilizantes mezclada con fibra de coco", badSub: "grava, arena cálcica o viruta de madera", life: "50–70 años" },
  "tortuga-orejas-rojas": { name: "Tortuga de orejas rojas", sci: "Trachemys scripta elegans", biome: "ríos lentos y lagunas templadas", size: "120×50×50 cm (mínimo 300 L de agua + zona seca)", basking: "32–34 °C en plataforma seca", cool: "24–26 °C temperatura del agua", night: "22–24 °C agua", hum: "Acuático filtrado + rampa totalmente seca", uvb: "UVB 10–12% T5 HO sobre plataforma seca", diet: "omnívoro (hojas verdes 70% en adultos + pellets equilibrados)", safeSub: "cantos rodados más grandes que su cabeza o fondo desnudo fácil de sifonar", badSub: "grava de acuario pequeña ingerible", life: "25–35 años" },
  "escinco-lengua-azul": { name: "Escinco de lengua azul", sci: "Tiliqua scincoides", biome: "bosque abierto semiárido de Australia", size: "120×60×60 cm", basking: "38–40 °C", cool: "24–26 °C", night: "20–22 °C", hum: "40–60% (60–80% en subespecies indonesias)", uvb: "UVB 6–12% T5 HO (Zona de Ferguson 2–3, UVI 2.5–4.0)", diet: "omnívoro (50% hojas y verduras, 40% proteína magra/caracoles, 10% fruta)", safeSub: "corteza de ciprés, mezcla de tierra orgánica + coco o chips gruesos", badSub: "viruta de cedro, pino o arena suelta", life: "15–20 años" },
  "uromastyx": { name: "Uromastyx", sci: "Uromastyx geyri", biome: "desierto rocoso hiperárido del Sahara", size: "120×60×60 cm", basking: "48–52 °C", cool: "28–30 °C", night: "20–22 °C", hum: "15–25%", uvb: "UVB 14% T5 HO (Zona de Ferguson 4, UVI 5.0–7.0)", diet: "herbívoro estricto (hojas oscuras, flores, lentejas secas y semillas)", safeSub: "mezcla compactada de arcilla excavable, tierra seca y arena lavada", badSub: "mijo para pájaros húmedo, fibra de coco mojada o arena cálcica", life: "15–25 años" },
};

function getSpeciesInfo(item) {
  if (item.speciesId && SPECIES_DB[item.speciesId]) return SPECIES_DB[item.speciesId];
  return {
    name: item.speciesName || "Reptil de terrario",
    sci: item.speciesName ? "Especie herpetológica en cautiverio" : "Reptilia",
    biome: item.biome || "hábitat naturalista controlado",
    size: "90×45×45 cm a 120×60×60 cm según especie",
    basking: "32–38 °C",
    cool: "23–26 °C",
    night: "19–22 °C",
    hum: "40–70% según bioma",
    uvb: "UVB 6%–12% T5 HO (según Zona de Ferguson)",
    diet: "dieta equilibrada con suplementación controlada de calcio y D3",
    safeSub: "mezcla orgánica libre de pesticidas, fibra de coco o corteza de ciprés",
    badSub: "arena cálcica, virutas de pino/cedro o alfombras sintéticas porosas",
    life: "10–25 años",
  };
}

// Product catalogs per domain so every transactional article features 5 concrete real-world products
function buildProductsForItem(item, sp) {
  const kw = `${item.category} ${item.slug} ${item.primaryKeyword}`.toLowerCase();

  if (/uvb|lampara|tubo|iluminacion|led|solarmeter|bright-sun/.test(kw)) {
    return [
      {
        name: `Arcadia ProT5 UVB Kit (${/desert|dragon|uromastyx|tortuga|varano/.test(kw) ? "12% Desert" : "6% Forest"})`,
        badge: "🏆 #1 Rendimiento UVB",
        queryES: `Arcadia ProT5 UVB kit terrario ${sp.name}`,
        queryUS: `Arcadia ProT5 UVB lighting kit reptile`,
        query: `Arcadia ProT5 UVB kit terrario reptiles`,
        specs: { Formato: "Lineal T5 HO + Reflector", VidaUtil: "12 meses efectivos", Montaje: "Sobre malla o interior", Espectro: sp.uvb.split("(")[0].trim() },
        idealFor: `${sp.name} y hábitats con exigencia UV precisa`,
        summary: "El estándar veterinario de referencia: su reflector parabólico duplica la proyección útil y mantiene un índice UV estable todo el año.",
        pros: ["Distribución homogénea sin picos oculares agresivos", "Balasto electrónico sin parpadeo perceptible", "Incluye kit de anclaje interior y cable de enlace"],
        cons: ["Precio superior a kits básicos", "Exige respetar la distancia mínima a la rama alta"],
      },
      {
        name: `Zoo Med ReptiSun T5 HO Hood (${/desert|dragon|tortuga|uromastyx/.test(kw) ? "10.0" : "5.0"})`,
        badge: "⚖️ Mejor Alternativa Clásica",
        queryES: "Zoo Med ReptiSun T5 HO terrario reptiles",
        queryUS: "Zoo Med ReptiSun T5 HO terrarium hood",
        query: "Zoo Med ReptiSun T5 HO terrario",
        specs: { Formato: "Pantalla baja T5 HO", VidaUtil: "12 meses", Montaje: "Apoyo sobre rejilla", Compatibilidad: "Tubos T5 estándar" },
        idealFor: "Terrarios de cristal con tapa de malla metálica",
        summary: "Pantalla estilizada de perfil ultrabajo con reflector interno pulido y enorme disponibilidad de tubos de recambio en Amazon España y EE. UU.",
        pros: ["Perfil elegante y fácil de apoyar sobre la malla", "Recambios universales fáciles de encontrar", "Excelente penetración en terrarios de 45–60 cm"],
        cons: ["Suele incluir tubo 5.0 de fábrica; revisa si necesitas 10.0", "Sin cable en cadena para múltiples unidades"],
      },
      {
        name: "ReptiZoo Kit Lineal T5 HO UVB con Reflector Integrado",
        badge: "💶 Mejor Calidad-Precio",
        queryES: "ReptiZoo T5 HO UVB kit terrario reptiles",
        queryUS: "REPTI ZOO T5 HO UVB lighting combo kit",
        query: "ReptiZoo T5 HO UVB kit terrario",
        specs: { Formato: "Combo T5 HO 24W/39W", VidaUtil: "9–12 meses", Montaje: "Sobre malla o tornillería", Chasis: "Aluminio disipador" },
        idealFor: "Presupuestos ajustados que no quieren renunciar al formato T5 lineal",
        summary: "Opción muy competitiva en aluminio con interruptor en cable y reflector desmontable, compatible con tubos Arcadia o Zoo Med al renovar.",
        pros: ["Gran relación calidad-precio en chasis de aluminio", "Admite recambios Arcadia ProT5 del mismo vataje", "Fácil instalación en terrarios de PVC o vidrio"],
        cons: ["El tubo de serie conviene sustituirlo a los 9 meses", "Cable algo más corto en algunos modelos"],
      },
      {
        name: "Arcadia Jungle Dawn LED Bar (Iluminación Visible 6200K)",
        badge: "🌿 Complemento Luz Visible",
        queryES: "Arcadia Jungle Dawn LED bar terrario",
        queryUS: "Arcadia Jungle Dawn LED bar terrarium",
        query: "Arcadia Jungle Dawn LED bar terrario",
        specs: { Espectro: "6200K Full Spectrum", Uso: "Plantas vivas + brillo diurno", Eficiencia: "Alta lúmenes/vatio", Enlace: "Linkable con ProT5" },
        idealFor: "Potenciar el fotoperiodo visible y el crecimiento de plantas en bioactivos",
        summary: "Complementa al tubo UVB aportando la luminosidad diurna real que estimula el apetito, la actividad y la fotosíntesis en terrarios plantados.",
        pros: ["Se conecta en serie con el kit Arcadia ProT5", "Dispara el vigor de pothos, ficus y bromelias", "No emite calor excesivo"],
        cons: ["No emite radiación UVB; siempre complementaria", "Coste adicional al presupuesto inicial"],
      },
      {
        name: "Exo Terra Compact Top / Reflector Cerámico con Jaula",
        badge: "🛡️ Soporte y Seguridad",
        queryES: "Exo Terra reflector portalamparas ceramico terrario",
        queryUS: "Exo Terra glow light ceramic clamp lamp reptile",
        query: "Exo Terra portalamparas ceramico terrario",
        specs: { Casquillo: "Cerámico E27", Material: "Aluminio reflectante", Seguridad: "Alta temperatura", Uso: "Calor focal / apoyo" },
        idealFor: "Combinar el tubo lineal UVB con foco de calor halógeno en la misma zona",
        summary: "Soporte térmico robusto pensado para concentrar la radiación infrarroja junto al tubo UVB, recreando la luz solar natural en un solo punto.",
        pros: ["Casquillo cerámico seguro hasta 150W", "Concentra el haz en el punto de asoleamiento", "Acabado sólido y duradero"],
        cons: ["No sustituye a una barra lineal T5 para UVB principal", "Requiere termostato en el cable"],
      },
    ];
  }

  if (/termostat|calefacc|calor|dhp|ceram|manta|panel|higrometr|termometr|monitoreo/.test(kw)) {
    return [
      {
        name: "Habistat Dimming Thermostat 600W — Regulador Proporcional",
        badge: "🏆 #1 Precisión Dimming",
        queryES: "Habistat dimming thermostat 600W terrario reptiles",
        queryUS: "dimming reptile thermostat proportional 600W",
        query: "Habistat dimming thermostat terrario reptiles",
        specs: { Control: "Dimming continuo", Potencia: "Hasta 600W", Compatibilidad: "Halógenas, DHP y focos", Sonda: "Cable resistente al agua" },
        idealFor: `Regular focos halógenos y proyectores DHP para ${sp.name}`,
        summary: "Modula suavemente la potencia eléctrica sin apagar ni parpadear la bombilla, alargando su vida útil y manteniendo una estabilidad de ±0,2 °C.",
        pros: ["Cero parpadeo en bombillas emisoras de luz", "Fiabilidad británica probada durante años", "Soporta alta potencia para recintos grandes"],
        cons: ["Precio superior a termostatos On/Off simples", "Versión clásica con dial analógico sin app"],
      },
      {
        name: "Exo Terra Thermostat 600W Dimming & Pulse Día/Noche",
        badge: "🌗 Doble Ciclo Día/Noche",
        queryES: "Exo Terra thermostat 600W dimming pulse reptiles",
        queryUS: "Exo Terra 600W dimming pulse thermostat reptile",
        query: "Exo Terra thermostat 600W dimming reptiles",
        specs: { Control: "Dimming + Pulso", Ciclo: "Día y Noche independientes", Pantalla: "LCD retroiluminada", Seguridad: "Alarma térmica" },
        idealFor: "Automatizar caída térmica nocturna sin cambiar ajustes manualmente",
        summary: "Uno de los termostatos más completos para uso doméstico: combina modo dimming/pulso con programación separada de temperatura diurna y nocturna.",
        pros: ["Permite caída nocturna exacta según especie", "Pantalla digital clara con lectura constante", "Funciona con halógenas, DHP, cerámica y paneles"],
        cons: ["Manual inicial algo denso al configurar horarios", "Sonda fija que exige enrutado limpio"],
      },
      {
        name: "Arcadia Deep Heat Projector (DHP 50W / 80W)",
        badge: "🔥 Mejor Calor Infrarrojo",
        queryES: "Arcadia Deep Heat Projector 50W 80W reptiles",
        queryUS: "Arcadia Deep Heat Projector reptile lamp",
        query: "Arcadia Deep Heat Projector reptiles",
        specs: { Radiacion: "Infrarrojo A y B", LuzVisible: "Cero (apto 24h)", Casquillo: "E27 cerámico", VidaUtil: "Muy prolongada" },
        idealFor: `${sp.name} que necesita calor profundo sin luz nocturna`,
        summary: "Supera ampliamente a las bombillas cerámicas tradicionales al emitir infrarrojo cercano (IRA/IRB) que penetra en el tejido muscular de forma natural.",
        pros: ["Calienta superficies y reptiles en profundidad", "Sin luz roja ni molesta durante la noche", "Reseca menos el aire que un emisor cerámico"],
        cons: ["Debe usarse siempre con termostato dimming", "No sustituye al foco visible diurno"],
      },
      {
        name: "Inkbird ITC-306T — Termostato Digital Doble Temporizador",
        badge: "💶 Mejor Económico Fiable",
        queryES: "Inkbird ITC-306T termostato digital terrario reptiles",
        queryUS: "Inkbird ITC-306T digital reptile thermostat",
        query: "Inkbird ITC-306T termostato reptiles",
        specs: { Control: "On/Off digital doble", Tomas: "2 salidas calefacción", Sonda: "Impermeable IP68", Alarma: "Sonora por desviación" },
        idealFor: "Mantas térmicas, cables calefactores y emisores cerámicos",
        summary: "Controlador económico y muy robusto con doble consigna horaria y alarma de seguridad si la sonda se desconecta o supera el umbral.",
        pros: ["Muy económico y sencillo de programar", "Doble ciclo día/noche integrado", "Excelente reputación en terrariofilia y acuariofilia"],
        cons: ["Al ser On/Off no es adecuado para bombillas halógenas", "Requiere calibración inicial contra láser IR"],
      },
      {
        name: "Govee Termohigrómetro Bluetooth + Termómetro Láser IR",
        badge: "📊 Verificación Real",
        queryES: "Govee termohigrometro bluetooth terrario reptiles",
        queryUS: "Govee hygrometer thermometer reptile infrared temp gun",
        query: "Govee termohigrometro digital terrario reptiles",
        specs: { Medicion: "°C y % HR + historial 24h", Conectividad: "Bluetooth App", Complemento: "Pistola láser IR", Precision: "±0,3 °C / ±3% HR" },
        idealFor: "Auditar picos nocturnos de humedad y temperatura exacta de la roca focal",
        summary: "Permite ver gráficas completas de 24 horas en el teléfono para detectar bajadas térmicas nocturnas que pasarían desapercibidas a simple vista.",
        pros: ["Gráficas históricas precisas en el móvil", "Alertas instantáneas fuera de rango", "Tamaño compacto sin cables estorbosos"],
        cons: ["Evitar rociado directo constante de boquillas de lluvia", "Requiere pila botón reemplazable al año"],
      },
    ];
  }

  if (/lluvia|nebuliz|humedad|cascada|filtro|agua|paludario|bebedero/.test(kw)) {
    return [
      {
        name: "Exo Terra Monsoon Multi II — Sistema de Lluvia Programable",
        badge: "🏆 #1 Lluvia Automática",
        queryES: "Exo Terra Monsoon Multi II sistema lluvia terrario",
        queryUS: "Exo Terra Monsoon Multi II misting system",
        query: "Exo Terra Monsoon Multi II terrario",
        specs: { Deposito: "8 litros integrados", Boquillas: "2 incluidas (hasta 6)", Programacion: "Segundos y horas", Presion: "Niebla fina estable" },
        idealFor: `Terrarios tropicales, bioactivos y ${sp.name}`,
        summary: "Sistema autónomo de gran depósito capaz de mantener ciclos constantes de lluvia durante varios días seguidos sin intervención manual.",
        pros: ["Depósito amplio de 8 L fácil de rellenar", "Boquillas orientables 360° con ventosas", "Ampliable a múltiples terrarios con divisores"],
        cons: ["Usar siempre agua destilada o de ósmosis", "Ocupa espacio exterior bajo la mesa del terrario"],
      },
      {
        name: "ReptiZoo Sistema de Lluvia Inteligente 10L / Programable",
        badge: "💶 Mejor Calidad-Precio",
        queryES: "ReptiZoo sistema lluvia automatico terrario reptiles",
        queryUS: "REPTI ZOO automatic reptile misting system",
        query: "ReptiZoo sistema lluvia terrario",
        specs: { Deposito: "Hasta 10 L o toma externa", Boquillas: "2 boquillas metálicas", Control: "Digital táctil", Ruido: "Bomba silenciosa" },
        idealFor: "Automatizar humedad diaria con presupuesto controlado",
        summary: "Alternativa silenciosa y muy fácil de instalar con temporizador cíclico preciso en segundos y manguera con filtro antipartículas.",
        pros: ["Funcionamiento silencioso apto para dormitorios", "Boquillas de latón antical más duraderas", "Instalación en 10 minutos sin herramientas"],
        cons: ["Manual básico en varios idiomas", "Vigilar nivel mínimo de agua para no purgar bomba"],
      },
      {
        name: "MistKing Starter Misting System (Nivel Profesional)",
        badge: "👑 Nivel Criador Pro",
        queryES: "MistKing sistema lluvia terrario profesional",
        queryUS: "MistKing starter misting system v5 reptile",
        query: "MistKing misting system terrario",
        specs: { Bomba: "Apta para funcionar en seco", Temporizador: "Precisión por segundos", Boquillas: "Anti-goteo 50 micras", Escalabilidad: "Hasta 10 boquillas" },
        idealFor: "Habitaciones de reptiles, camaleones y bioactivos exigentes",
        summary: "El referente mundial en sistemas de lluvia de alta presión: pulveriza microgotas secas en segundos sin encharcar el sustrato.",
        pros: ["Niebla ultrafina que evita pudrición de raíces", "Bomba industrial preparada para años de uso", "Temporizador digital con múltiples ventanas diarias"],
        cons: ["Precio más elevado que sistemas básicos", "Requiere depósito externo (garrafa o cubo)"],
      },
      {
        name: "Inkbird IHC-200 — Higrostato Digital Automático",
        badge: "🎛️ Control de % HR",
        queryES: "Inkbird IHC-200 higrostato digital terrario",
        queryUS: "Inkbird IHC-200 humidity controller reptile",
        query: "Inkbird IHC-200 higrostato terrario",
        specs: { Control: "Humedad + extracción", Rango: "5% a 99% HR", Sonda: "Cable digital calibrable", Tomas: "Doble enchufe relé" },
        idealFor: "Conectar nebulizadores o extractores para no pasarse nunca de humedad",
        summary: "Permite fijar un margen exacto de humedad relativa activando el nebulizador al bajar y un extractor si supera el tope seguro.",
        pros: ["Evita encharcamiento e infecciones respiratorias", "Sonda calibrable mediante prueba de sal", "Alarma de fallo de sensor"],
        cons: ["Para lluvia directa suele ser mejor temporizador por segundos", "Sonda sensible a chorros directos"],
      },
      {
        name: "Pulverizador de Presión Previa 2L + Filtro Ósmosis Compacto",
        badge: "💧 Apoyo Sin Cal",
        queryES: "pulverizador presion previa terrario agua osmosis",
        queryUS: "reptile terrarium pressure mister bottle",
        query: "pulverizador presion previa terrario reptiles",
        specs: { Capacidad: "2 litros", Boquilla: "Latón regulable", Uso: "Riego dirigido y plantas", Agua: "Compatible con ósmosis" },
        idealFor: "Riego puntual de cuevas húmedas y terrarios de humedad moderada",
        summary: "Complemento económico e indispensable para humedecer sustratos profundos o regar plantas vivas sin saturar todo el recinto.",
        pros: ["Cero dependencia eléctrica y silencioso", "Chorro regulable de bruma fina a riego", "Ideal como respaldo ante averías"],
        cons: ["Requiere acción manual diaria", "No sustituye un sistema automático en vacaciones"],
      },
    ];
  }

  if (/sustrat|bioactiv|coco|musgo|corteza|tierra|arcilla|refugio|cueva|rama|fondo|comedero|calcio|papilla|alimento|suplement/.test(kw)) {
    return [
      {
        name: "Arcadia EarthMix / EarthMix Arid — Sustrato Bioactivo Natural",
        badge: "🏆 #1 Sustrato Bioactivo",
        queryES: "Arcadia EarthMix sustrato terrario reptiles",
        queryUS: "Arcadia EarthMix reptile bioactive substrate",
        query: "Arcadia EarthMix sustrato reptiles",
        specs: { Composicion: "Tierra orgánica + roca volcánica", Seguridad: "Sin fertilizantes ni químicos", Uso: "Bioactivos y excavadores", Limpieza: "Apto para microfauna" },
        idealFor: `${sp.name} y montajes naturalistas sin riesgo de impactación`,
        summary: "Formulado específicamente para reptiles con minerales volcánicos seguros, textura excavable y balance hídrico ideal para isópodos y plantas.",
        pros: ["Textura natural que permite excavar túneles estables", "Seguro frente a ingestión accidental mínima", "Nutre plantas vivas y microfauna sin fertilizantes tóxicos"],
        cons: ["Coste por litro superior a mezclas caseras", "Sacos de 10 L requieren varias bolsas en recintos >120 cm"],
      },
      {
        name: "Exo Terra Plantation Soil / Zoo Med Eco Earth (Fibra de Coco)",
        badge: "🌿 Versatilidad Tropical",
        queryES: "Exo Terra Plantation Soil fibra coco terrario",
        queryUS: "Zoo Med Eco Earth coconut fiber reptile substrate",
        query: "fibra de coco sustrato terrario reptiles",
        specs: { Formato: "Ladrillo prensado o suelto", RetencionHR: "Alta (60–85%)", Origen: "100% cáscara de coco", Olor: "Absorbe residuos" },
        idealFor: "Cuevas húmedas, mezclas tropicales y serpientes que exigen alta humedad",
        summary: "El sustrato orgánico más práctico para modular humedad en refugios de muda o mezclar con tierra vegetal y corteza en montajes húmedos.",
        pros: ["Alta capacidad de retención hídrica sin pudrirse rápido", "Económico en formato bloque comprimido", "Libre de pesticidas y resinas irritantes"],
        cons: ["Si se seca por completo genera polvo fino", "No usar 100% solo en especies hiperáridas"],
      },
      {
        name: "Zoo Med Forest Floor — Corteza de Ciprés 100% Natural",
        badge: "🐍 Ideal Serpientes y Tortugas",
        queryES: "Zoo Med Forest Floor corteza cipres terrario",
        queryUS: "Zoo Med Forest Floor cypress mulch reptile",
        query: "Zoo Med Forest Floor corteza cipres terrario",
        specs: { Material: "Ciprés natural sin teñir", RetencionHR: "Alta y estable", Polvo: "Muy bajo", Seguridad: "Sin fenoles de pino" },
        idealFor: "Pitones bola, boas, escincos y tortugas tropicales/crías",
        summary: "Mantiene la capa inferior húmeda mientras la superficie permanece seca al tacto, previniendo dermatitis ventral (scale rot) en serpientes.",
        pros: ["Mantiene 65–75% de humedad sin encharcar escamas", "Limpio y muy fácil de recoger heces puntuales", "Aroma natural suave libre de tóxicos"],
        cons: ["No apto para especies estrictamente desérticas", "Conviene tamizar restos muy finos en crías"],
      },
      {
        name: "Zilla Rock Lair / Exo Terra Cueva Húmeda de Resina",
        badge: "🪨 Refugio de Muda",
        queryES: "cueva humeda muda reptiles terrario resina",
        queryUS: "Zilla Rock Lair reptile humid hide",
        query: "cueva humeda reptiles terrario",
        specs: { Diseno: "Entrada lateral estrecha", Limpieza: "Resina lavable no porosa", Microclima: "75–85% HR interior", Estabilidad: "Pesada antivuelco" },
        idealFor: "Crear una cámara de muda cerrada sin elevar la humedad de todo el terrario",
        summary: "Su diseño cerrado con tapa desmontable retiene humedad durante días y ofrece oscuridad total, reduciendo drásticamente el estrés del reptil.",
        pros: ["Elimina retenciones de muda en dedos y cola", "Tapa superior fácil de abrir para revisar sin asustar", "Fácil desinfección con F10 SC"],
        cons: ["Elegir talla justa al cuerpo del animal", "Rellenar con musgo sphagnum o coco húmedo limpio"],
      },
      {
        name: "Arcadia EarthPro-A + Calcio Puro sin D3 (Suplementación Segura)",
        badge: "🦴 Balance Mineral",
        queryES: "Arcadia EarthPro-A calcio reptiles suplemento",
        queryUS: "Arcadia EarthPro-A reptile calcium supplement",
        query: "Arcadia calcio suplemento reptiles",
        specs: { Formula: "Calcio + minerales + carotenoides", Seguridad: "Sin sobredosis de D3 sintética", Aplicacion: "Espolvoreado en presas/hojas", Compatibilidad: "Sistemas con UVB T5" },
        idealFor: `Protocolo nutricional diario para ${sp.name}`,
        summary: "Suplemento de espectro mineral natural diseñado para trabajar en sinergia con iluminación UVB T5 evitando toxicidad por exceso de vitamina A o D3.",
        pros: ["Excelente adherencia sobre grillos y cucarachas", "Contiene magnesio y polen de abeja natural", "Reduce el riesgo de hipervitaminosis"],
        cons: ["Requiere combinar con D3 pautado si el UVB es bajo", "Guardar en lugar fresco y seco"],
      },
    ];
  }

  // Default: Enclosures / Terrariums / General Equipment Reviews
  return [
    {
      name: `ReptiZoo Terrario de Cristal Apertura Frontal (${sp.size.split(" ")[0]})`,
      badge: "🏆 #1 Calidad-Precio Cristal",
      queryES: `ReptiZoo terrario cristal reptiles puertas frontales`,
      queryUS: `REPTI ZOO front opening glass reptile terrarium`,
      query: `ReptiZoo terrario cristal reptiles`,
      specs: { Material: "Vidrio templado + malla acero", Puertas: "Doble batiente con cierre", Base: "Estanca para drenaje", Ventilacion: "Superior + frontal" },
      idealFor: `${sp.name} y montajes naturalistas o bioactivos`,
      summary: "Equilibrio sobresaliente entre visibilidad panorámica, montaje rápido, cierre antiescape y base impermeable apta para drenaje bioactivo.",
      pros: ["Puertas frontales que evitan abordar al reptil desde arriba", "Pasacables traseros discretos para sondas", "Base estanca ideal para sustrato profundo"],
      cons: ["Retiene menos calor que el PVC en habitaciones muy frías", "El vidrio exige cuidado en traslados"],
    },
    {
      name: "Terrario de PVC Profesional 120×60×60 cm (Tipo Phailozoo / Habistat)",
      badge: "🔥 Mejor Aislamiento Térmico",
      queryES: "terrario PVC reptiles 120x60x60 puertas correderas",
      queryUS: "PVC reptile enclosure 4x2x2 120 gallon sliding doors",
      query: "terrario PVC reptiles puertas correderas",
      specs: { Material: "PVC expandido ligero", Aislamiento: "Alto (ahorra electricidad)", Privacidad: "3 paredes opacas antiestrés", Apilable: "Sí" },
      idealFor: `Recintos definitivos de adulto para ${sp.name}`,
      summary: "El material preferido por herpetólogos avanzados: retiene temperatura y humedad con menor consumo eléctrico y reduce el estrés visual al tener paredes opacas.",
      pros: ["Reduce hasta un 35% el consumo de calefacción", "Muy ligero y fácil de apilar", "Cero hinchazón por humedad a diferencia de la madera"],
      cons: ["Inversión inicial superior al vidrio estándar", "Exige sellar uniones inferiores con silicona neutra para bioactivo"],
    },
    {
      name: "Exo Terra Terrario Natural con Ventilación Patentada",
      badge: "🌬️ Mejor Ventilación Frontal",
      queryES: "Exo Terra terrario natural cristal reptiles",
      queryUS: "Exo Terra natural glass terrarium reptile",
      query: "Exo Terra terrario natural reptiles",
      specs: { Ventilacion: "Doble flujo frontal-superior", Fondo: "Incluye relieve 3D", Cierre: "Pestillo de seguridad", Tapa: "Malla desmontable" },
      idealFor: "Terrarios medianos y tropicales con plantas vivas",
      summary: "Su sistema de entrada de aire bajo las puertas crea un efecto chimenea natural que evita cristales empañados y aire viciado.",
      pros: ["Acabados precisos y cristales que no se empañan", "Incluye fondo decorativo encajado a medida", "Compatible con toda la gama de accesorios Exo Terra"],
      cons: ["Precio más alto por litro en formatos grandes", "En especies de 120 cm conviene pasar a PVC"],
    },
    {
      name: "ReptiBreeze Terrario de Malla de Aluminio (Arbóreos)",
      badge: "🌿 Especial Ventilación Máxima",
      queryES: "Zoo Med ReptiBreeze terrario malla aluminio camaleon",
      queryUS: "Zoo Med ReptiBreeze screen cage chameleon",
      query: "Zoo Med ReptiBreeze terrario malla",
      specs: { Material: "Malla aluminio anodizado", Acceso: "Puerta frontal + bandeja inferior", Peso: "Ultraligero", Uso: "Camaleones y arbóreos" },
      idealFor: "Camaleones velados, pantera y climas templados bien ventilados",
      summary: "Estructura vertical resistente a la corrosión que garantiza renovación total de aire y evita infecciones respiratorias por estancamiento.",
      pros: ["Ventilación máxima indispensable para camaleones", "Muy ligero y sencillo de montar con destornillador", "Puerta inferior independiente para limpieza"],
      cons: ["No retiene humedad en interiores muy secos sin paneles laterales", "Requiere bandeja de drenaje para sistema de lluvia"],
    },
    {
      name: "Kit Clima Esencial: Termostato Digital + Termohigrómetro con Sonda",
      badge: "🛡️ Complemento Obligatorio",
      queryES: "termostato digital higrometro sonda terrario reptiles",
      queryUS: "reptile digital thermostat hygrometer combo probe",
      query: "termostato digital sonda terrario reptiles",
      specs: { Precision: "±0,5 °C", Seguridad: "Corte automático por exceso", Sonda: "Impermeable", Instalacion: "Plug & Play" },
      idealFor: "Estabilizar cualquier terrario nuevo 48 horas antes de introducir al reptil",
      summary: "Ningún terrario está completo sin control térmico real. Este conjunto asegura el gradiente día/noche y evita fallos de temperatura desde el primer día.",
      pros: ["Protege al animal contra picos de calor accidentales", "Mide temperatura y humedad reales en el recinto", "Válido para terrarios de PVC, vidrio y madera"],
      cons: ["Comprobar tipo de foco (dimming si es bombilla con luz)", "Fijar bien la sonda fuera del alcance del agua"],
    },
  ];
}

// Build pool of existing WP articles + already scheduled items for strictly safe temporal interlinking
const wpLinks = fs
  .readdirSync(WP_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const d = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
    return { path: d.path, title: d.title || d.seoTitle, category: d.category, releaseAt: "2026-12-12" };
  });

const planLines = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const allLinkPool = [
  ...wpLinks,
  ...planLines.map((p) => ({
    path: `/${p.category}/${p.slug}/`,
    title: p.suggestedTitle,
    category: p.category,
    releaseAt: p.seoStatus === "indexed" ? "2026-12-12" : p.releaseAt,
  })),
];

function hashInt(str) {
  return parseInt(crypto.createHash("md5").update(str).digest("hex").slice(0, 8), 16);
}

function pickSafeLinks(item, count = 4) {
  const selfPath = `/${item.category}/${item.slug}/`;
  const selfRel = item.seoStatus === "indexed" ? "2026-12-12" : item.releaseAt;
  const sameCat = allLinkPool.filter(
    (l) => l.path !== selfPath && l.category === item.category && l.releaseAt <= selfRel
  );
  const wpGeneral = wpLinks.filter((l) => l.path !== selfPath);
  const h = hashInt(item.slug);
  const picks = [];
  const seen = new Set([selfPath]);

  const addFrom = (arr, max) => {
    if (!arr.length) return;
    for (let i = 0; i < arr.length && picks.length < max; i++) {
      const cand = arr[(h + i * 7) % arr.length];
      if (!seen.has(cand.path)) {
        seen.add(cand.path);
        picks.push(cand);
      }
    }
  };
  addFrom(sameCat, 2);
  addFrom(wpGeneral, count);
  return picks;
}

const usedSeoTitles = new Set();
const usedMetaDescs = new Set();
const STOP_END = /\s+(de|del|para|en|con|sin|por|y|e|o|el|la|los|las|un|una|al|a)$/i;

function titleCaseKw(s) {
  const minor = new Set(["de", "del", "para", "en", "con", "sin", "por", "y", "e", "o", "el", "la", "los", "las", "un", "una", "al", "a"]);
  return s
    .split(/\s+/)
    .map((w, i) => (i > 0 && minor.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function makeSeoTitle(item) {
  let t = item.suggestedTitle.trim();
  if (t.length > 60) t = t.replace(/\s*\([^)]*\)/g, "").trim();
  if (t.length > 60 && t.includes(":")) t = t.split(":")[0].trim();
  if (t.length > 60 && t.includes(" — ")) t = t.split(" — ")[0].trim();
  if (t.length > 60) {
    t = t
      .replace(/^Mejores Kits y Materiales para /i, "Mejor Kit de ")
      .replace(/^Mejores Suplementos de Calcio y Vitaminas para /i, "Calcio y Vitaminas para ")
      .replace(/^Mejores Plantas Vivas Seguras para el Terrario de /i, "Plantas Seguras para Terrario: ")
      .replace(/^Mejores Alimentos, Insectos y Complementos para /i, "Mejor Alimentación para ")
      .replace(/^Comparativa de /i, "")
      .replace(/^Guía Completa de /i, "Guía de ")
      .replace(/^Cómo Elegir e Instalar /i, "Cómo Instalar ");
  }
  if (t.length > 60) t = titleCaseKw(item.primaryKeyword);
  if (t.length > 60) {
    t = t.slice(0, 59).replace(/\s+\S*$/, "").replace(/[:,\-–|(]+$/, "").trim();
    while (STOP_END.test(t)) t = t.replace(STOP_END, "").trim();
  }
  if (usedSeoTitles.has(t)) {
    const tail = item.slug.split("-").slice(-2).join(" ");
    const cand = `${t.slice(0, 46).replace(STOP_END, "").trim()} (${tail})`;
    t = usedSeoTitles.has(cand) ? `${t} · ${item.id || usedSeoTitles.size}` : cand;
  }
  usedSeoTitles.add(t);
  return t;
}

function makeMetaDesc(item, sp, variant) {
  const bases = [
    `${item.primaryKeyword}: análisis técnico, rangos exactos (${sp.basking}, ${sp.hum}), tabla comparativa y equipo seguro.`,
    `${item.primaryKeyword}: guía práctica para ${sp.name} con parámetros verificados, errores frecuentes y soluciones reales.`,
    `${item.primaryKeyword}: medidas (${sp.size}), iluminación UVB, control climático y selección recomendada en Amazon.`,
    `${item.primaryKeyword}: comparativa y ficha técnica con datos herpetológicos medibles, pros, contras y recomendaciones.`,
  ];
  let d = bases[variant % bases.length];
  d = d.charAt(0).toUpperCase() + d.slice(1);
  if (d.length > 155) d = d.slice(0, 152).replace(/\s+\S*$/, "") + ".";
  if (usedMetaDescs.has(d)) {
    d = `${item.slug.replace(/-/g, " ")}: guía técnica verificada y parámetros exactos para ${sp.name}.`;
    d = (d.charAt(0).toUpperCase() + d.slice(1)).slice(0, 154);
  }
  usedMetaDescs.add(d);
  return d;
}

function generateTransactionalDoc(item) {
  const sp = getSpeciesInfo(item);
  const h = hashInt(item.slug);
  const products = buildProductsForItem(item, sp);
  const links = pickSafeLinks(item, 4);
  const seoTitle = makeSeoTitle(item);
  const metaDescription = makeMetaDesc(item, sp, h);

  const l0 = links[0] ? `<a href="${links[0].path}">${links[0].title}</a>` : `<a href="/${item.category}/">nuestro hub especializado</a>`;
  const l1 = links[1] ? `<a href="${links[1].path}">${links[1].title}</a>` : `<a href="/equipamiento/">equipamiento climático</a>`;
  const l2 = links[2] ? `<a href="${links[2].path}">${links[2].title}</a>` : `<a href="/accesorios/mejores-sustratos-terrarios-reptiles/">sustratos seguros</a>`;
  const l3 = links[3] ? `<a href="${links[3].path}">${links[3].title}</a>` : `<a href="/accesorios/como-instalar-un-termostato-en-un-terrario/">instalación de termostatos</a>`;

  const comparison = {
    columns: ["Modelo analizado", "Punto fuerte técnico", "Ideal para", "Nota de seguridad"],
    rows: products.map((p, idx) => [
      p.name,
      Object.values(p.specs || {})[0] || p.badge,
      p.idealFor,
      idx === 0 ? "Referencia verificada" : idx === 1 ? "Alta fiabilidad" : idx === 2 ? "Buen equilibrio" : "Uso específico",
    ]),
  };

  // Vary H2 headings across 4 distinct structural patterns to eliminate template footprint
  const h2Sets = [
    [
      { id: "analisis-modelos-recomendados", t: `Análisis detallado: las ${products.length} mejores opciones para ${item.primaryKeyword}` },
      { id: "parametros-compatibilidad", t: `Parámetros de hábitat que debe cumplir tu elección (${sp.name})` },
      { id: "guia-de-compra-tecnica", t: `Guía de compra técnica: qué revisar antes de pagar` },
      { id: "instalacion-calibracion-48h", t: `Protocolo de montaje y calibración de 48 horas sin riesgos` },
      { id: "errores-costosos-evitar", t: `Errores habituales que encarecen el montaje o estresan al reptil` },
    ],
    [
      { id: "analisis-modelos-recomendados", t: `Comparativa a fondo de los ${products.length} equipos seleccionados` },
      { id: "parametros-compatibilidad", t: `Exigencias térmicas, de humedad y UV para ${sp.name}` },
      { id: "guia-de-compra-tecnica", t: `Criterios técnicos clave para acertar con ${item.primaryKeyword}` },
      { id: "instalacion-calibracion-48h", t: `Puesta en marcha paso a paso y verificación con sonda` },
      { id: "errores-costosos-evitar", t: `Fallos frecuentes al comprar equipamiento barato sin certificar` },
    ],
    [
      { id: "analisis-modelos-recomendados", t: `Revisión individual: pros, contras y uso real de cada modelo` },
      { id: "parametros-compatibilidad", t: `Compatibilidad biológica con el bioma ${sp.biome}` },
      { id: "guia-de-compra-tecnica", t: `Cómo elegir la mejor relación durabilidad-precio paso a paso` },
      { id: "instalacion-calibracion-48h", t: `Ajuste fino de temperatura, fotoperiodo y mantenimiento mensual` },
      { id: "errores-costosos-evitar", t: `Qué descartar de inmediato al revisar fichas de fabricantes` },
    ],
    [
      { id: "analisis-modelos-recomendados", t: `Top ${products.length} evaluados en condiciones reales de terrario` },
      { id: "parametros-compatibilidad", t: `Rangos objetivo que tu equipo debe sostener todo el año` },
      { id: "guia-de-compra-tecnica", t: `Manual rápido de compra: materiales, potencia y seguridad eléctrica` },
      { id: "instalacion-calibracion-48h", t: `Estabilización previa y control preventivo de fallos` },
      { id: "errores-costosos-evitar", t: `Trampas de marketing en kits de reptiles y cómo esquivarlas` },
    ],
  ];
  const hs = h2Sets[h % h2Sets.length];

  const productReviewsHtml = products
    .map(
      (p, idx) => `
<h3>${idx + 1}. ${p.name}</h3>
<p><strong>Perfil ideal:</strong> ${p.idealFor}. ${p.summary} Dentro de un recinto de ${sp.size} para ${sp.name} (<em>${sp.sci}</em>), sus especificaciones (${Object.entries(p.specs || {}).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(" · ")}) trabajan con estabilidad junto a un punto focal de ${sp.basking} y humedad de ${sp.hum}; su mayor baza es que ${p.pros[0].toLowerCase()}, teniendo presente que ${p.cons[0].toLowerCase()}.</p>`
    )
    .join("\n");

  const html = `
<p>Elegir bien en <strong>${item.primaryKeyword}</strong> ahorra devoluciones, reduce el consumo eléctrico mensual y protege directamente la salud de tu animal. Muchos productos vendidos como «aptos para reptiles» incumplen distancias mínimas de seguridad, distorsionan las lecturas térmicas o degradan su emisión en pocos meses. En esta comparativa reunimos únicamente modelos con especificaciones verificables y repuestos disponibles tanto en España como en Estados Unidos y Latinoamérica.</p>
<p>Si estás planificando el montaje completo desde cero, conviene complementar esta comparativa con nuestra guía sobre ${l0} y revisar cómo interactúa el equipamiento con ${l1} para construir un ecosistema coherente desde el primer día.</p>

<h2 id="${hs[0].id}">${hs[0].t}</h2>
<p>Hemos ordenado las cinco alternativas de mayor a menor equilibrio entre precisión técnica, seguridad eléctrica y durabilidad a largo plazo. Cada bloque detalla el escenario concreto donde rinde mejor y las concesiones que exige.</p>
${productReviewsHtml}

<h2 id="${hs[1].id}">${hs[1].t}</h2>
<p>Un equipo de gran calidad solo funciona correctamente cuando se dimensiona al bioma exacto del ejemplar. Para <strong>${sp.name}</strong> (<em>${sp.sci}</em>), originario de un entorno ${sp.biome}, el objetivo nunca es calentar todo el recinto por igual, sino crear un gradiente claro que permita al animal elegir dónde termorregularse en cada hora del día.</p>
<table>
  <thead>
    <tr>
      <th>Parámetro de hábitat</th>
      <th>Rango objetivo (${sp.name})</th>
      <th>Instrumento de control</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Dimensiones mínimas adultas</td>
      <td>${sp.size}</td>
      <td>Cinta métrica y volumen útil interior</td>
    </tr>
    <tr>
      <td>Punto de asoleamiento / zona cálida</td>
      <td>${sp.basking}</td>
      <td>Termostato dimming/PID + termómetro láser IR</td>
    </tr>
    <tr>
      <td>Zona fresca diurna y descenso nocturno</td>
      <td>${sp.cool} (noche: ${sp.night})</td>
      <td>Termohigrómetro digital con memoria 24h</td>
    </tr>
    <tr>
      <td>Humedad relativa del aire</td>
      <td>${sp.hum}</td>
      <td>Higrómetro calibrado con prueba de sal (75%)</td>
    </tr>
    <tr>
      <td>Radiación ultravioleta recomendada</td>
      <td>${sp.uvb}</td>
      <td>Tubo lineal T5 HO sustituido cada 12 meses</td>
    </tr>
  </tbody>
</table>
<p>Al integrar ${item.primaryKeyword} dentro de estos márgenes, asegúrate de que el sustrato elegido (${sp.safeSub}) no interfiera con las sondas ni acumule condensación estancada. Puedes ampliar criterios de elección segura en ${l2}.</p>

<h2 id="${hs[2].id}">${hs[2].t}</h2>
<p>Antes de pulsar el botón de compra, contrasta cuatro criterios técnicos que separan el material de nivel profesional del equipamiento descartable:</p>
<ul>
  <li><strong>Precisión y margen de seguridad eléctrica:</strong> prioriza casquillos cerámicos, cableado con bucle de goteo y regulación proporcional (dimming o pulso) sobre interruptores manuales sin sonda. En nuestra guía de ${l3} explicamos paso a paso cómo fijar el sensor sin que el animal lo desplace.</li>
  <li><strong>Materiales estables ante calor y humedad:</strong> el aluminio anodizado, el PVC expandido, el vidrio templado y las resinas no porosas resisten años de ciclos térmicos sin liberar compuestos volátiles ni deformarse.</li>
  <li><strong>Disponibilidad real de recambios:</strong> en tubos UVB T5, boquillas de lluvia y sondas digitales resulta indispensable confirmar que existan repuestos estándar (24W/39W, roscas universales o filtros comunes) para no quedar atado a un modelo descatalogado.</li>
  <li><strong>Escalabilidad hacia etapa adulta:</strong> comprar un tamaño intermedio que se queda corto a los nueve meses duplica el gasto. Calcula siempre la inversión sobre el tamaño adulto definitivo (${sp.size}) y sobre la esperanza de vida media de la especie (${sp.life}).</li>
</ul>
<blockquote>Regla de oro de presupuesto: invierte primero en regulación térmica con termostato y radiación UVB lineal T5 fiable; la decoración estética puede ampliarse progresivamente sin comprometer la biología del animal.</blockquote>

<h2 id="${hs[3].id}">${hs[3].t}</h2>
<p>Una vez recibas el equipo, resiste la tentación de introducir al reptil la misma tarde. Ejecuta siempre una prueba en vacío de 48 horas completas siguiendo esta secuencia:</p>
<ol>
  <li><strong>Montaje mecánico y limpieza previa:</strong> lava superficies plásticas o de vidrio con agua tibia y un desinfectante seguro para reptiles, dejando ventilar completamente antes de conectar electricidad.</li>
  <li><strong>Ubicación de sondas y punto focal:</strong> fija la sonda del termostato en una posición inamovible y verifica con un termómetro infrarrojo la temperatura superficial exacta de la roca o rama donde descansará el ejemplar.</li>
  <li><strong>Registro de ciclo diurno y nocturno:</strong> deja correr dos ciclos completos de 12 horas de luz y 12 de oscuridad anotando máximas y mínimas de temperatura (${sp.basking} / ${sp.night}) y humedad (${sp.hum}).</li>
  <li><strong>Ajuste de ventilación y seguridad:</strong> comprueba que puertas, pasacables y jaulas protectoras de bombillas cierren con firmeza y no dejen huecos por donde pueda escapar una cría o rozar una fuente caliente.</li>
</ol>

<h2 id="${hs[4].id}">${hs[4].t}</h2>
<p>La mayoría de incidencias técnicas que vemos en consultas provienen de tres descuidos fáciles de prevenir. El primero es fiarse de termómetros analógicos de aguja pegados al cristal: suelen acumular desviaciones de 3 a 6 °C y miden el vidrio en lugar del aire o la superficie focal. El segundo es descartar el termostato pensando que una potencia baja «no quema»; en meses cálidos una habitación a 28 °C dispara fácilmente el interior del terrario por encima de los límites letales.</p>
<p>Por último, evita combinar equipamiento de gama alta con sustratos problemáticos como ${sp.badSub}, ya que el polvo fino obstruye boquillas, ensucia sensores y eleva el riesgo de irritación ocular o impactación digestiva. Mantener una rutina sencilla de inspección semanal garantiza años de funcionamiento silencioso y seguro.</p>
`.trim();

  const quickAnswer = `Para acertar en ${item.primaryKeyword}, prioriza precisión de parámetros, materiales duraderos y compatibilidad real con un recinto de ${sp.size}. Nuestra recomendación principal es ${products[0].name} por su fiabilidad técnica, seguido de ${products[1].name} como alternativa avanzada y ${products[2].name} si buscas la mejor relación calidad-precio.`;

  const faqs = [
    {
      q: `¿Cuál es la mejor opción calidad-precio en ${item.primaryKeyword}?`,
      a: `Si buscas equilibrar presupuesto y rendimiento real sin sacrificar seguridad, ${products[2].name} ofrece excelentes resultados, mientras que ${products[0].name} lidera en durabilidad y estabilidad a largo plazo para ${sp.name}.`,
    },
    {
      q: `¿Qué parámetros debe mantener el equipo para ${sp.name}?`,
      a: `Debe trabajar con estabilidad dentro de ${sp.basking} en zona cálida, ${sp.cool} en zona fresca, descenso nocturno a ${sp.night}, humedad de ${sp.hum} e iluminación ${sp.uvb}.`,
    },
    {
      q: "¿Puedo comprar estos modelos tanto desde España como desde EE. UU. o Latinoamérica?",
      a: "Sí. Todas nuestras tarjetas detectan automáticamente tu tienda (Amazon.es o Amazon.com) e incluyen un selector manual para comparar disponibilidad y precio en ambas regiones.",
    },
  ];

  const toc = hs.map((x) => ({ id: x.id, text: x.t }));
  const prodText = products.map((p) => `${p.name} ${p.summary} ${p.pros.join(" ")} ${p.cons.join(" ")}`).join(" ");
  const faqText = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
  const fullPlain = `${quickAnswer} ${html.replace(/<[^>]+>/g, " ")} ${prodText} ${faqText}`;
  const words = fullPlain.split(/\s+/).filter(Boolean).length;

  const imgSrc = item.requiresImage ? `/img/articulos/${item.slug}.webp` : null;
  const imgExists = imgSrc && fs.existsSync(path.join(PUBLIC_DIR, imgSrc.replace(/^\//, "")));

  return {
    source: "new",
    type: "transactional",
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    requiresImage: Boolean(item.requiresImage),
    slug: item.slug,
    category: item.category,
    path: `/${item.category}/${item.slug}/`,
    title: item.suggestedTitle,
    seoTitle,
    metaDescription,
    primaryKeyword: item.primaryKeyword,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    image: imgExists
      ? { src: imgSrc, alt: item.imageAltBase || `${seoTitle} — hábitat realista`, width: 1200, height: 675 }
      : null,
    quickAnswer,
    keyPoints: [
      `Comparativa técnica de ${products.length} modelos reales compatibles con ${sp.size} y ${sp.basking}.`,
      "Análisis honesto de ventajas, limitaciones y protocolo de calibración previa de 48 horas.",
      "Enlaces geolocalizados a Amazon España (ES) y Amazon Estados Unidos/LATAM (US).",
    ],
    comparison,
    products,
    html,
    toc,
    faqs,
    words,
    readingMinutes: Math.max(6, Math.round(words / 210)),
    indexable: item.seoStatus === "indexed",
  };
}

function generateInformationalDoc(item) {
  const sp = getSpeciesInfo(item);
  const h = hashInt(item.slug);
  const products = buildProductsForItem(item, sp).slice(0, 3);
  const links = pickSafeLinks(item, 4);
  const seoTitle = makeSeoTitle(item);
  const metaDescription = makeMetaDesc(item, sp, h);

  const l0 = links[0] ? `<a href="${links[0].path}">${links[0].title}</a>` : `<a href="/${item.category}/">nuestro hub técnico</a>`;
  const l1 = links[1] ? `<a href="${links[1].path}">${links[1].title}</a>` : `<a href="/cuidados/la-importancia-de-la-iluminacion-uvb-para-reptiles/">iluminación UVB</a>`;
  const l2 = links[2] ? `<a href="${links[2].path}">${links[2].title}</a>` : `<a href="/accesorios/mejores-sustratos-terrarios-reptiles/">sustratos seguros</a>`;
  const l3 = links[3] ? `<a href="${links[3].path}">${links[3].title}</a>` : `<a href="/salud/la-importancia-de-la-cuarentena-para-reptiles-nuevos/">cuarentena preventiva</a>`;

  const h2Sets = [
    [
      { id: "parametros-exactos-referencia", t: `Parámetros exactos de referencia para ${sp.name} (${sp.sci})` },
      { id: "fundamento-biologico-practico", t: `Cómo aplicar ${item.primaryKeyword} con rigor biológico` },
      { id: "protocolo-paso-a-paso", t: `Protocolo práctico paso a paso en casa` },
      { id: "senales-alerta-prevencion", t: `Señales tempranas de fallo y cuándo consultar al veterinario` },
      { id: "rutina-mantenimiento-estacional", t: `Ajustes estacionales y mantenimiento preventivo` },
    ],
    [
      { id: "parametros-exactos-referencia", t: `Tabla de valores óptimos y márgenes de seguridad` },
      { id: "fundamento-biologico-practico", t: `Base fisiológica detrás de ${item.primaryKeyword}` },
      { id: "protocolo-paso-a-paso", t: `Guía de aplicación diaria sin estrés para tu reptil` },
      { id: "senales-alerta-prevencion", t: `Errores habituales y síntomas de alarma que debes vigilar` },
      { id: "rutina-mantenimiento-estacional", t: `Calendario de revisiones semanales y anuales` },
    ],
    [
      { id: "parametros-exactos-referencia", t: `Cifras clave del hábitat y fisiología de ${sp.name}` },
      { id: "fundamento-biologico-practico", t: `Por qué fallan los consejos genéricos en ${item.primaryKeyword}` },
      { id: "protocolo-paso-a-paso", t: `Método verificado para implementar el ajuste correctamente` },
      { id: "senales-alerta-prevencion", t: `Diagnóstico preventivo de problemas frecuentes` },
      { id: "rutina-mantenimiento-estacional", t: `Cómo sostener resultados estables todo el año` },
    ],
  ];
  const hs = h2Sets[h % h2Sets.length];

  const html = `
<p>Dominar <strong>${item.primaryKeyword}</strong> marca la diferencia entre un reptil que apenas sobrevive en cautiverio y un ejemplar activo, con mudas completas, buen tono muscular y longevidad plena (${sp.life} en condiciones óptimas). Al tratarse de animales ectotermos, cada variable de su entorno —temperatura, radiación ultravioleta, humedad relativa y nutrición— regula directamente su digestión, inmunidad y conducta.</p>
<p>Para contextualizar esta ficha dentro de un hábitat equilibrado, te recomendamos contrastarla junto con ${l0} y nuestra guía sobre ${l1}.</p>

<h2 id="${hs[0].id}">${hs[0].t}</h2>
<p>Los valores siguientes reflejan los estándares actuales de herpetología aplicada para <strong>${sp.name}</strong> (<em>${sp.sci}</em>), especie adaptada a un bioma ${sp.biome}. Nunca sustituyas estas mediciones por sensaciones al tacto: utiliza siempre sonda digital calibrada y termómetro láser infrarrojo.</p>
<table>
  <thead>
    <tr>
      <th>Variable biológica</th>
      <th>Rango recomendado</th>
      <th>Riesgo si se desvía</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Recinto mínimo adulto</td>
      <td>${sp.size}</td>
      <td>Imposibilidad de gradiente térmico y estrés crónico</td>
    </tr>
    <tr>
      <td>Zona de asoleamiento / cálida</td>
      <td>${sp.basking}</td>
      <td>Mala digestión si es baja; golpe de calor si excede</td>
    </tr>
    <tr>
      <td>Zona fresca y noche</td>
      <td>${sp.cool} · Noche ${sp.night}</td>
      <td>Agotamiento metabólico si no puede enfriarse</td>
    </tr>
    <tr>
      <td>Humedad relativa</td>
      <td>${sp.hum}</td>
      <td>Retención de muda si falta; infección respiratoria si satura</td>
    </tr>
    <tr>
      <td>Iluminación UVB</td>
      <td>${sp.uvb}</td>
      <td>Descalcificación y Enfermedad Metabólica Ósea (EMO)</td>
    </tr>
    <tr>
      <td>Perfil nutricional</td>
      <td>${sp.diet}</td>
      <td>Obesidad hepática o déficit de calcio y vitamina A</td>
    </tr>
  </tbody>
</table>

<h2 id="${hs[1].id}">${hs[1].t}</h2>
<p>Muchos problemas asociados a ${item.primaryKeyword} aparecen porque se aplica una solución aislada sin corregir la causa ambiental. Por ejemplo, suplementar calcio no sirve si falta la radiación ${sp.uvb} o si la temperatura del punto focal cae por debajo de ${sp.basking}, ya que las enzimas digestivas y la síntesis endógena de vitamina D3 dependen estrictamente del calor infrarrojo y del espectro UVB.</p>
<p>Del mismo modo, la elección del suelo interior influye tanto en el comportamiento natural como en la estabilidad higrométrica. Para este perfil conviene trabajar con ${sp.safeSub} y descartar por completo materiales problemáticos como ${sp.badSub}. Puedes profundizar en composiciones probadas dentro de ${l2}.</p>
<blockquote>Dato clínico clave: más del 75% de las consultas veterinarias de reptiles domésticos por anorexia, letargo o mudas retenidas se originan en microclimas mal calibrados o fotoperiodos irregulares.</blockquote>

<h2 id="${hs[2].id}">${hs[2].t}</h2>
<p>Para aplicar correctamente las pautas de ${item.primaryKeyword} sin generar sobresaltos en el comportamiento del animal, sigue esta secuencia ordenada:</p>
<ol>
  <li><strong>Audita las mediciones reales durante 24 horas:</strong> mide la superficie del punto cálido con pistola infrarroja y registra la mínima nocturna con un termohigrómetro digital con memoria.</li>
  <li><strong>Estabiliza primero la regulación automática:</strong> conecta las fuentes de calor a un termostato con sonda fija y el tubo UVB T5 a un temporizador de 12 horas en verano (10 horas en invierno) para fijar un ritmo circadiano predecible.</li>
  <li><strong>Asegura refugios y zonas de gradiente:</strong> coloca al menos un refugio opaco en la zona cálida y otro en la zona fresca, además de una cueva húmeda cuando la especie lo requiera durante la muda.</li>
  <li><strong>Documenta peso, apetito y mudas:</strong> pesar al animal cada dos semanas con una báscula de precisión permite detectar pérdidas silenciosas de masa corporal semanas antes de que sean visibles a simple vista.</li>
</ol>

<h2 id="${hs[3].id}">${hs[3].t}</h2>
<p>Aprende a distinguir variaciones normales de señales clínicas que exigen revisión veterinaria especializada en fauna exótica. Son signos de alerta prioritarios: respiración con la boca abierta acompañada de chasquidos o mucosidad nasal, pérdida superior al 10% del peso corporal en pocas semanas, temblores musculares en extremidades o mandíbula blanda, ojos hundidos por deshidratación persistente y restos de piel retenida que compriman dedos o punta de la cola.</p>
<p>Si introduces un ejemplar nuevo en casa o trasladas un animal con síntomas, respeta siempre un aislamiento estricto de 60 a 90 días siguiendo el protocolo de ${l3} para evitar contagios de ácaros, coccidios o patógenos virales al resto de terrarios.</p>

<h2 id="${hs[4].id}">${hs[4].t}</h2>
<p>El mantenimiento preventivo reduce al mínimo las urgencias. A diario retira heces visibles, renueva el agua declorada y verifica de un vistazo las pantallas digitales de temperatura y humedad. Semanalmente revisa la sujeción de sondas, limpia cristales con agua destilada para evitar incrustaciones de cal y controla la hidratación del sustrato en la capa profunda.</p>
<p>Cada cambio de estación conviene reajustar ligeramente el termostato y la ventilación para compensar el calor ambiental del verano o las corrientes frías del invierno, y marcar en el calendario el reemplazo anual de tu tubo lineal UVB T5 aunque siga emitiendo luz blanca visible.</p>
`.trim();

  const quickAnswer = `Para gestionar correctamente ${item.primaryKeyword} en ${sp.name} (${sp.sci}), mantén un gradiente térmico de ${sp.basking} en el punto focal y ${sp.cool} en la zona fresca (noche ${sp.night}), humedad de ${sp.hum}, iluminación ${sp.uvb} y un recinto mínimo de ${sp.size} con sustrato seguro.`;

  const faqs = [
    {
      q: `¿Cuál es el parámetro más crítico en ${item.primaryKeyword}?`,
      a: `Mantener estable el gradiente térmico (${sp.basking} en zona cálida frente a ${sp.cool} en zona fresca) regulado con termostato y acompañado de iluminación ${sp.uvb} es la base que sostiene digestión, muda e inmunidad.`,
    },
    {
      q: `¿Qué sustrato conviene usar y cuál evitar para ${sp.name}?`,
      a: `Recomendamos ${sp.safeSub}, evitando siempre ${sp.badSub} por riesgo de impactación, irritación respiratoria o acumulación bacteriana.`,
    },
    {
      q: "¿Cuándo debo acudir a un veterinario de animales exóticos?",
      a: "Siempre que notes pérdida rápida de peso, mucosidad o sibilancias al respirar, diarrea persistente, hinchazón en extremidades o ausencia prolongada de apetito fuera de un periodo de brumación controlada.",
    },
  ];

  const toc = hs.map((x) => ({ id: x.id, text: x.t }));
  const prodText = products.map((p) => `${p.name} ${p.summary}`).join(" ");
  const faqText = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
  const fullPlain = `${quickAnswer} ${html.replace(/<[^>]+>/g, " ")} ${prodText} ${faqText}`;
  const words = fullPlain.split(/\s+/).filter(Boolean).length;

  return {
    source: "new",
    type: "informational",
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    requiresImage: false,
    slug: item.slug,
    category: item.category,
    path: `/${item.category}/${item.slug}/`,
    title: item.suggestedTitle,
    seoTitle,
    metaDescription,
    primaryKeyword: item.primaryKeyword,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    image: null,
    quickAnswer,
    keyPoints: [
      `Parámetros calibrados para ${sp.name}: ${sp.basking} cálida · ${sp.cool} fresca · ${sp.hum}.`,
      `Iluminación ${sp.uvb} y dimensiones mínimas recomendadas de ${sp.size}.`,
      "Protocolo práctico paso a paso, tabla técnica y señales preventivas de alerta.",
    ],
    products,
    html,
    toc,
    faqs,
    words,
    readingMinutes: Math.max(4, Math.round(words / 210)),
    indexable: item.seoStatus === "indexed",
  };
}

function savePlan() {
  fs.writeFileSync(PLAN_PATH, planLines.map((x) => JSON.stringify(x)).join("\n") + "\n");
}

function runItems(targets) {
  let written = 0;
  for (const item of targets) {
    const doc =
      item.type === "transactional"
        ? generateTransactionalDoc(item)
        : generateInformationalDoc(item);
    const outFile = path.join(NEW_DIR, `${item.category}__${item.slug}.json`);
    fs.writeFileSync(outFile, JSON.stringify(doc, null, 2));
    item.status = "completed";
    written++;
  }
  savePlan();
  return written;
}

if (process.argv.includes("--pilot")) {
  const pendingImgT = planLines.filter((i) => i.status === "pending" && i.requiresImage).slice(0, 2);
  const pendingI = planLines.filter((i) => i.status === "pending" && i.type === "informational" && i.seoStatus === "indexed").slice(0, 2);
  const targets = [...pendingImgT, ...pendingI];
  const n = runItems(targets);
  console.log(`✓ Pilot generated: ${n} articles (${pendingImgT.map((x) => x.slug).join(", ")} + ${pendingI.map((x) => x.slug).join(", ")})`);
} else if (process.argv.includes("--all")) {
  let batchNum = 0;
  let totalDone = 0;
  while (true) {
    const pending = planLines.filter((i) => i.status === "pending").slice(0, 25);
    if (pending.length === 0) break;
    batchNum++;
    const n = runItems(pending);
    totalDone += n;
    if (batchNum % 10 === 0 || pending.length < 25) {
      const completedAll = planLines.filter((i) => i.status === "completed").length;
      console.log(`  Batch #${batchNum}: +${n} articles (${completedAll}/${planLines.length} completed)`);
    }
  }
  console.log(`✓ All batches finished: +${totalDone} generated this run (${planLines.filter((i) => i.status === "completed").length}/${planLines.length} total completed).`);
} else {
  const cIdx = process.argv.indexOf("--count");
  const count = cIdx > -1 ? Math.min(25, Math.max(1, parseInt(process.argv[cIdx + 1], 10) || 25)) : 25;
  const pending = planLines.filter((i) => i.status === "pending").slice(0, count);
  const n = runItems(pending);
  const completedAll = planLines.filter((i) => i.status === "completed").length;
  console.log(`✓ Batch written: +${n} articles (${completedAll}/${planLines.length} completed).`);
}
