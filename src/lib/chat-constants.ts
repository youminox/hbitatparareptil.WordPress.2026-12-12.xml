export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/reptilhabitat-chat";

export const CHAT_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVod2p2dWhiaW1xYWt2enFidnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MTk0MDEsImV4cCI6MjA4NDA5NTQwMX0.bU9VYNS6MGE-Dx4OrD45t6jb4AAtv3da_DLPFXNLnb4";

export const CHAT_DEFAULT_WELCOME =
  "¡Hola! Soy el Asesor Herpetológico IA de ReptilHabitat. Pregúntame por el terrario ideal, iluminación UVB, termostatos, humedad, sustratos seguros o cuidados exactos para tu reptil.";

export const CHAT_STARTER_OPTIONS = [
  "¿Qué terrario y UVB necesita un gecko leopardo?",
  "¿Cómo elegir termostato PID o dimming?",
  "Parámetros de terrario para camaleón velado",
  "Mejores sustratos sin riesgo de impactación",
];
