import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { AUTHOR_ROLE, LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial",
  description: `Conoce al equipo editorial de ${SITE_NAME}.net, dirigido por ${LEGAL_OWNER}, y nuestros criterios técnicos de verificación.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <SimplePage title="Sobre Nosotros y Metodología Editorial" eyebrow="Autoría y rigor E-E-A-T" path="/sobre-nosotros/">
      <p>
        <strong>{SITE_NAME}.net</strong> es una plataforma editorial independiente en español creada y dirigida por{" "}
        <strong>{LEGAL_OWNER}</strong> ({AUTHOR_ROLE}), con sede en <strong>{LEGAL_LOCATION}</strong>. Nuestro
        objetivo es elevar el estándar del cuidado de reptiles en cautiverio sustituyendo mitos heredados por
        parámetros medibles de temperatura, humedad, radiación UVB y diseño de hábitats.
      </p>
      <h2>Nuestra metodología de investigación y verificación</h2>
      <ol>
        <li>
          <strong>Parámetros biológicos contrastados:</strong> cada ficha de especie y guía de equipamiento se
          construye alrededor de las <em>Zonas de Ferguson</em> (UVI recomendado), gradientes térmicos medidos en °C,
          humedad relativa real y dimensiones mínimas para ejemplares adultos.
        </li>
        <li>
          <strong>Evaluación práctica de equipamiento:</strong> al comparar terrarios, tubos UVB T5, termostatos
          PID/dimming, sistemas de lluvia y sustratos priorizamos la durabilidad eléctrica, la precisión de sonda y la
          ausencia de riesgos de quemaduras o impactación.
        </li>
        <li>
          <strong>Auditoría y actualización continua:</strong> revisamos periódicamente nuestras publicaciones para
          retirar consejos obsoletos (como el uso de arenas cálcicas o piedras calefactoras sin control) y reflejar los
          avances actuales en terrariofilia naturalista y bioactiva.
        </li>
      </ol>
      <h2>Transparencia y contacto</h2>
      <p>
        Este sitio se financia mediante publicidad contextual (Google AdSense) y enlaces de afiliación a Amazon.es y
        Amazon.com, siempre claramente identificados. Si detectas un dato mejorable o deseas contactar con la dirección
        editorial, escríbenos a <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> o visita nuestra página de{" "}
        <Link href="/contacto/">Contacto</Link>.
      </p>
    </SimplePage>
  );
}
