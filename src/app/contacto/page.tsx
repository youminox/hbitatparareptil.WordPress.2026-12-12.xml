import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import OpenChatButton from "@/components/OpenChatButton";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Contacta con la dirección editorial de ${SITE_NAME}.net (${LEGAL_OWNER}, ${LEGAL_LOCATION}).`,
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <SimplePage title="Contacto" eyebrow="Atención editorial" path="/contacto/">
      <p>
        ¿Tienes una sugerencia técnica, una corrección editorial o una consulta legal sobre{" "}
        <strong>{SITE_NAME}.net</strong>? Puedes comunicarte directamente con la dirección del proyecto:
      </p>
      <ul>
        <li><strong>Titular responsable:</strong> {LEGAL_OWNER}</li>
        <li><strong>Ubicación:</strong> {LEGAL_LOCATION}</li>
        <li><strong>Correo electrónico directo:</strong> <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a></li>
      </ul>
      <h2>¿Tienes una duda rápida sobre tu terrario o especie?</h2>
      <p>
        Para consultas inmediatas sobre medidas de recinto, tubos UVB T5, termostatos o sustratos seguros, puedes usar
        nuestro Asesor Herpetológico IA disponible las 24 horas en español:
      </p>
      <div className="mt-4">
        <OpenChatButton label="Abrir Asesor ReptilHabitat IA" className="btn btn-primary text-sm" />
      </div>
    </SimplePage>
  );
}
