import Link from "next/link";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME } from "@/lib/site";

const HUB_COL_1 = [
  { href: "/tipos-de-terrarios/", label: "Tipos de Terrarios" },
  { href: "/equipamiento/", label: "Equipamiento y Clima" },
  { href: "/accesorios/", label: "Accesorios y Sustratos" },
  { href: "/resenas/", label: "Reseñas y Comparativas" },
  { href: "/disenos/", label: "Diseños Bioactivos" },
  { href: "/consejos/", label: "Consejos Prácticos" },
];

const HUB_COL_2 = [
  { href: "/cuidados/", label: "Cuidados por Especie" },
  { href: "/nutricion/", label: "Nutrición y Suplementos" },
  { href: "/salud/", label: "Salud y Prevención" },
  { href: "/comportamiento/", label: "Comportamiento" },
  { href: "/reproduccion/", label: "Reproducción e Incubación" },
];

const LEGAL_LINKS = [
  { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
  { href: "/aviso-afiliados-amazon/", label: "Aviso de Afiliados de Amazon" },
  { href: "/politica-privacidad/", label: "Política de Privacidad" },
  { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
  { href: "/politica-de-cookies/", label: "Política de Cookies" },
  { href: "/aviso-legal/", label: "Aviso Legal" },
  { href: "/contacto/", label: "Contacto" },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#071611] text-white/80">
      <div className="wrap py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#15803d] to-[#84cc16] text-[#071611]">
                🦎
              </span>
              <span>
                {SITE_NAME}
                <span className="text-[#84cc16]">.net</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Portal técnico independiente en español sobre diseño de terrarios, iluminación UVB,
              termostatos, sustratos seguros y cuidados basados en parámetros reales para reptiles.
            </p>
            <p className="mt-4 text-xs text-white/55">
              Titular: <strong className="text-white/85">{LEGAL_OWNER}</strong> · {LEGAL_LOCATION} ·{" "}
              <a href={`mailto:${LEGAL_EMAIL}`} className="underline hover:text-[#bef264]">
                {LEGAL_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <p className="font-display text-sm font-extrabold uppercase tracking-wider text-[#bef264]">
              Hábitat y Equipamiento
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {HUB_COL_1.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-sm font-extrabold uppercase tracking-wider text-[#bef264]">
              Biología y Cuidados
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {HUB_COL_2.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-sm font-extrabold uppercase tracking-wider text-[#bef264]">
              Transparencia y Legal
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {LEGAL_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/50">
          <p>
            En calidad de Afiliado de Amazon, {SITE_NAME}.net obtiene ingresos por las compras adscritas que
            cumplen los requisitos aplicables en Amazon.es y Amazon.com sin coste adicional para el comprador.
            La información veterinaria es orientativa y no sustituye la consulta presencial con un veterinario
            de animales exóticos.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} {SITE_NAME}.net — Propiedad de {LEGAL_OWNER} ({LEGAL_LOCATION}). Todos
            los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
