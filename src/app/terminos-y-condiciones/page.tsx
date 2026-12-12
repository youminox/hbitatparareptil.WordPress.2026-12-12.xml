import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description: `Condiciones de uso del portal técnico ${SITE_NAME}.net, propiedad de ${LEGAL_OWNER}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <SimplePage title="Términos y Condiciones" eyebrow="Condiciones de uso" path="/terminos-y-condiciones/">
      <p>
        El acceso y uso del sitio web <strong>{SITE_URL}</strong> ({SITE_NAME}), propiedad de{" "}
        <strong>{LEGAL_OWNER}</strong> (domiciliado en {LEGAL_LOCATION}, correo {LEGAL_EMAIL}), implica la aceptación
        de los presentes Términos y Condiciones.
      </p>
      <h2>1. Uso adecuado del portal</h2>
      <p>
        El usuario se compromete a hacer un uso lícito de los contenidos, guías comparativas y del Asesor Herpetológico
        IA, absteniéndose de realizar acciones de raspado automatizado abusivo, envío de spam o manipulación del servicio.
      </p>
      <h2>2. Enlaces a terceros y disponibilidad de productos</h2>
      <p>
        Las comparativas incluyen enlaces hacia Amazon.es y Amazon.com. Los precios, disponibilidad, garantías y envíos
        dependen exclusivamente de Amazon y sus vendedores en el momento de la compra. {SITE_NAME} no vende directamente
        equipos ni animales vivos.
      </p>
      <h2>3. Limitación de responsabilidad</h2>
      <p>
        Aunque auditamos periódicamente las tablas de parámetros climáticos, UVB y seguridad eléctrica, el usuario es
        responsable de verificar las especificaciones de cada fabricante y consultar a un veterinario de exóticos ante
        cualquier signo de enfermedad en su reptil.
      </p>
    </SimplePage>
  );
}
