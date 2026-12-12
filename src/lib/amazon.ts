export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: "terrarium" | "uvb" | "heating" | "humidity" | "substrate" | "nutrition";
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  product: { asinES?: string; asinUS?: string; queryES?: string; queryUS?: string; query?: string },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || "terrario reptiles");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || "reptile terrarium");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user is browsing from Spain/Europe or USA/LATAM
 * based on browser timezone and locale.
 * Defaults to "ES" during SSR since Spain is #1 in GSC clicks and AdSense RPM.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export const DEFAULT_REPTILE_CATALOG: Record<string, AmazonProductRecommendation> = {
  REPTIZOO_GLASS: {
    id: "reptizoo-glass",
    badge: "🏆 #1 Terrario Puerta Frontal",
    title: "ReptiZoo Terrario de Cristal con Apertura Frontal y Malla",
    subtitle: "Ventilación superior de acero inoxidable, cierre de seguridad y base estanca apta para sustrato o drenaje.",
    features: [
      "Puertas batientes frontales para manejo sin estrés desde arriba",
      "Tapa de malla desmontable compatible con tubos UVB T5",
      "Orificios pasacables sellables para sondas de termostato",
    ],
    categoryType: "terrarium",
    queryES: "ReptiZoo terrario cristal reptiles apertura frontal",
    queryUS: "REPTI ZOO glass reptile terrarium front opening",
    ctaLabel: "Ver precio en Amazon",
  },
  ARCADIA_PROT5: {
    id: "arcadia-prot5",
    badge: "☀️ Estándar Veterinario UVB",
    title: "Arcadia ProT5 UVB Kit (6% Forest / 12% Desert)",
    subtitle: "Sistema lineal T5 HO con reflector parabólico de alto rendimiento para síntesis segura de vitamina D3.",
    features: [
      "Emisión UVB estable durante 12 meses continuos",
      "Disponible en 6% (tropicales) y 12%/14% (desérticos)",
      "Previene la Enfermedad Metabólica Ósea (EMO)",
    ],
    categoryType: "uvb",
    queryES: "Arcadia ProT5 UVB kit terrario reptiles",
    queryUS: "Arcadia ProT5 UVB lighting kit reptile",
    ctaLabel: "Ver kit UVB en Amazon",
  },
  INKBIRD_THERMOSTAT: {
    id: "inkbird-thermostat",
    badge: "🌡️ Control Térmico Seguro",
    title: "Inkbird ITC-306T — Termostato Digital Día/Noche con Sonda",
    subtitle: "Regulación automática de doble ciclo térmico para evitar quemaduras y caídas nocturnas bruscas.",
    features: [
      "Dos temperaturas independientes para día y noche",
      "Sonda impermeable de respuesta rápida con alarma",
      "Compatible con mantas térmicas, cables y emisores cerámicos",
    ],
    categoryType: "heating",
    queryES: "Inkbird ITC-306T termostato reptiles terrario",
    queryUS: "Inkbird ITC-306T reptile thermostat day night",
    ctaLabel: "Ver oferta en Amazon",
  },
  ARCADIA_DHP: {
    id: "arcadia-dhp",
    badge: "🔥 Calor Infrarrojo Natural",
    title: "Arcadia Deep Heat Projector 50W / 80W — Proyector de Calor",
    subtitle: "Emite infrarrojos A y B sin luz visible, ideal para calentar profundamente día y noche sin alterar el sueño.",
    features: [
      "Calentamiento tisular más natural que los emisores cerámicos",
      "Cero contaminación lumínica nocturna",
      "Alta durabilidad con termostato dimming/PID",
    ],
    categoryType: "heating",
    queryES: "Arcadia Deep Heat Projector reptiles terrario",
    queryUS: "Arcadia Deep Heat Projector reptile heating",
    ctaLabel: "Ver precio en Amazon",
  },
  MISTING_SYSTEM: {
    id: "misting-system",
    badge: "💧 Humedad Automática",
    title: "Sistema de Lluvia Automático Programable para Terrarios",
    subtitle: "Boquillas de nebulización fina 360° con temporizador digital para camaleones y biomas tropicales.",
    features: [
      "Intervalos programables por segundos y horas",
      "Bomba silenciosa compatible con agua de ósmosis",
      "Mantiene hidratadas plantas vivas y reptiles arbóreos",
    ],
    categoryType: "humidity",
    queryES: "sistema lluvia automatico nebulizador terrario reptiles",
    queryUS: "automatic reptile misting system terrarium fogger",
    ctaLabel: "Ver sistema en Amazon",
  },
  COCO_SUBSTRATE: {
    id: "coco-substrate",
    badge: "🌿 Sustrato Natural Seguro",
    title: "Fibra de Coco y Sustrato Natural sin Fertilizantes",
    subtitle: "Retiene humedad sin proliferación rápida de moho y es la base ideal para cuevas húmedas y montajes bioactivos.",
    features: [
      "100% orgánico, lavado y libre de pesticidas o aditivos",
      "Seguro frente a ingestión accidental en dosis mínimas",
      "Gran rendimiento por bloque comprimido",
    ],
    categoryType: "substrate",
    queryES: "fibra de coco sustrato terrario reptiles natural",
    queryUS: "coconut fiber reptile terrarium substrate natural",
    ctaLabel: "Ver sustrato en Amazon",
  },
};

export function inferCategoryType(text: string): AmazonProductRecommendation["categoryType"] {
  const low = text.toLowerCase();
  if (/uvb|t5|luz|lampara|foco|iluminacion/.test(low)) return "uvb";
  if (/termostat|calefacc|calor|manta|dhp|ceram|termometr/.test(low)) return "heating";
  if (/humed|lluvia|nebuliz|higrometr|agua|cascada/.test(low)) return "humidity";
  if (/sustrat|coco|bioactiv|musgo|corteza|tierra/.test(low)) return "substrate";
  if (/calcio|vitamin|dieta|aliment|insect|grillo|comedero/.test(low)) return "nutrition";
  return "terrarium";
}
