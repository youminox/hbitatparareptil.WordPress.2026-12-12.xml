import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: `Uso de cookies técnicas, publicitarias y de afiliados en ${SITE_NAME}.net.`,
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage title="Política de Cookies" eyebrow="Transparencia web" path="/politica-de-cookies/">
      <p>
        En <strong>{SITE_URL}</strong> ({SITE_NAME}), titularidad de <strong>{LEGAL_OWNER}</strong>, utilizamos
        cookies propias y de terceros para garantizar el funcionamiento técnico de la plataforma, recordar preferencias
        del visitante y mostrar publicidad relevante mediante Google AdSense.
      </p>
      <h2>1. Tipos de cookies que utilizamos</h2>
      <ul>
        <li><strong>Cookies técnicas y de preferencia:</strong> permiten el funcionamiento básico, el identificador seudonimizado del chat IA y la tienda preferida de Amazon (ES/US).</li>
        <li><strong>Cookies publicitarias (Google AdSense):</strong> Google utiliza cookies para servir anuncios basados en visitas previas. Puedes inhabilitar la publicidad personalizada en la configuración de anuncios de Google.</li>
        <li><strong>Cookies de afiliación (Amazon):</strong> al hacer clic en un enlace hacia Amazon.es o Amazon.com, Amazon puede asignar una cookie de atribución temporal para reconocer la referencia sin coste adicional para ti.</li>
      </ul>
      <h2>2. Gestión y desactivación</h2>
      <p>
        Puedes bloquear o eliminar las cookies en cualquier momento desde la configuración de tu navegador (Chrome,
        Safari, Firefox o Edge). Para dudas sobre esta política escribe a{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
