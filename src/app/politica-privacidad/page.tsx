import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Política de Privacidad y tratamiento de datos personales de ${SITE_NAME}.net, propiedad de ${LEGAL_OWNER}.`,
  alternates: { canonical: `${SITE_URL}/politica-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <SimplePage title="Política de Privacidad" eyebrow="Protección de datos" path="/politica-privacidad/">
      <p>
        Última actualización: 12 de diciembre de 2026. En cumplimiento de la normativa aplicable en materia de
        protección de datos personales, te informamos con total transparencia sobre cómo recopila, utiliza y
        protege tus datos el sitio web <strong>{SITE_URL}</strong> ({SITE_NAME}).
      </p>
      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li><strong>Titular:</strong> {LEGAL_OWNER}</li>
        <li><strong>Domicilio:</strong> {LEGAL_LOCATION}</li>
        <li><strong>Correo electrónico de contacto:</strong> {LEGAL_EMAIL}</li>
        <li><strong>Dominio web:</strong> {SITE_URL}</li>
      </ul>
      <h2>2. Datos que recopilamos</h2>
      <p>
        Al navegar por {SITE_NAME} no exigimos registro previo. Únicamente tratamos datos técnicos mínimos de
        navegación, cookies publicitarias y analíticas (si otorgas consentimiento), los mensajes que envíes de
        forma voluntaria al Asesor Herpetológico IA (almacenados de manera seudonimizada para mejorar la atención)
        y los datos que remitas directamente por correo electrónico a {LEGAL_EMAIL}.
      </p>
      <h2>3. Finalidad y base legal</h2>
      <ul>
        <li>Responder consultas enviadas por correo electrónico o a través del chat de orientación técnica.</li>
        <li>Medir el rendimiento editorial del portal y mostrar anuncios gestionados por Google AdSense.</li>
        <li>Gestionar enlaces de afiliado hacia Amazon.es y Amazon.com sin acceder a tus datos bancarios ni pedidos.</li>
      </ul>
      <h2>4. Terceros proveedores</h2>
      <p>
        Este sitio opera sobre infraestructura en la nube de Vercel (alojamiento web), Supabase (base de datos
        del asistente virtual), Google AdSense (publicidad contextual) y Amazon Associates (enlaces de afiliación).
        Cada proveedor trata los datos bajo sus propias políticas y acuerdos de privacidad.
      </p>
      <h2>5. Derechos del usuario</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición y limitación escribiendo en
        cualquier momento a <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> indicando el asunto «Protección de Datos — ReptilHabitat».
      </p>
    </SimplePage>
  );
}
