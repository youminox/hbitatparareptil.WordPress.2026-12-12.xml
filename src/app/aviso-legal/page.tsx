import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_EMAIL, LEGAL_LOCATION, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: `Información legal y titularidad de ${SITE_NAME}.net, gestionado por ${LEGAL_OWNER}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage title="Aviso Legal" eyebrow="Información del titular" path="/aviso-legal/">
      <h2>1. Datos identificativos del titular</h2>
      <p>
        El presente portal web <strong>{SITE_URL}</strong> ({SITE_NAME}) es titularidad de:
      </p>
      <ul>
        <li><strong>Titular:</strong> {LEGAL_OWNER}</li>
        <li><strong>Domicilio:</strong> {LEGAL_LOCATION}</li>
        <li><strong>Correo electrónico:</strong> <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a></li>
      </ul>
      <h2>2. Objeto del sitio web</h2>
      <p>
        {SITE_NAME} es una publicación editorial independiente en español dedicada a la divulgación técnica sobre
        terrarios, equipamiento climático, iluminación UVB, sustratos, alimentación y cuidados preventivos de reptiles.
      </p>
      <h2>3. Propiedad intelectual e industrial</h2>
      <p>
        Todos los textos, tablas técnicas, diseños, código fuente, gráficos y fotografías propias publicadas en
        {SITE_NAME} están protegidos por derechos de autor. Queda prohibida su reproducción total o parcial con
        fines comerciales sin autorización escrita previa de {LEGAL_OWNER}. Las marcas mencionadas (Exo Terra,
        Arcadia, Zoo Med, ReptiZoo, Amazon, etc.) pertenecen a sus respectivos propietarios.
      </p>
      <h2>4. Exclusión de responsabilidad veterinaria</h2>
      <p>
        La información publicada tiene finalidad exclusivamente divulgativa y orientativa. Ante cualquier síntoma
        clínico, lesión o enfermedad de un reptil, acude siempre a un médico veterinario especialista en fauna exótica.
      </p>
    </SimplePage>
  );
}
