export default function HabitatCounters({
  publishedTotal,
  transactionalTotal,
  informationalTotal,
  hubsCount,
}: {
  publishedTotal: number;
  transactionalTotal: number;
  informationalTotal: number;
  hubsCount: number;
}) {
  const stats = [
    { v: `${publishedTotal}+`, l: "Guías activas indexadas", sub: "Auditadas y actualizadas" },
    { v: `${transactionalTotal}+`, l: "Comparativas de equipo", sub: "Terrarios, UVB y control PID" },
    { v: `${informationalTotal}+`, l: "Fichas por especie", sub: "Gradientes y nutrición real" },
    { v: `${hubsCount}`, l: "Silos especializados", sub: "Navegación en ≤ 3 clics" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.l} className="glass p-6 text-center">
          <p className="font-display text-4xl font-extrabold text-[#bef264]">{s.v}</p>
          <p className="mt-2 font-display text-sm font-bold text-white">{s.l}</p>
          <p className="mt-1 text-xs text-white/65">{s.sub}</p>
        </div>
      ))}
    </div>
  );
}
