import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Divulgación transparente del Programa de Afiliados de Amazon en ${SITE_NAME}.net.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage title="Aviso de Afiliados de Amazon" eyebrow="Transparencia comercial" path="/aviso-afiliados-amazon/">
      <p>
        <strong>{SITE_NAME}.net</strong>, propiedad de <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION}), participa
        en el <strong>Programa de Afiliados de Amazon EU</strong> (Amazon.es) y en el{" "}
        <strong>Amazon Services LLC Associates Program</strong> (Amazon.com), programas diseñados para ofrecer a los
        sitios web un modo de obtener comisiones por publicidad al enlazar a productos en Amazon.
      </p>
      <h2>¿Tiene algún coste adicional para ti?</h2>
      <p>
        <strong>No.</strong> El precio del producto en Amazon es exactamente el mismo compres desde un enlace de
        {SITE_NAME} o accediendo directamente. La pequeña comisión que recibimos financia el alojamiento, las pruebas
        técnicas y el mantenimiento editorial gratuito de nuestras guías.
      </p>
      <h2>Independencia editorial</h2>
      <p>
        Nuestras recomendaciones priorizan la seguridad biológica del reptil (emisión UVB real verificable, control
        térmico con termostato, materiales libres de tóxicos y dimensiones adultas honestas). Todos los enlaces
        comerciales hacia Amazon llevan los atributos <code>rel=&quot;nofollow sponsored&quot;</code>. Para consultas
        comerciales o editoriales escribe a <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
