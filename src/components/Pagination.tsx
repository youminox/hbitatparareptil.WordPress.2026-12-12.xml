import Link from "next/link";

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (p: number) => (p === 1 ? `${basePath}` : `${basePath}pagina/${p}/`);

  const pages: (number | "dots")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== "dots") {
      pages.push("dots");
    }
  }

  return (
    <nav aria-label="Paginación de artículos" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#0e241d] transition hover:border-[#15803d] hover:text-[#15803d]"
        >
          ← Anterior
        </Link>
      )}

      {pages.map((p, idx) =>
        p === "dots" ? (
          <span key={`d-${idx}`} className="px-2 text-sm text-[var(--muted)]">
            …
          </span>
        ) : p === currentPage ? (
          <span
            key={p}
            aria-current="page"
            className="grid h-10 min-w-10 place-items-center rounded-full bg-[#15803d] px-3 text-sm font-extrabold text-white"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(p)}
            className="grid h-10 min-w-10 place-items-center rounded-full border border-[var(--line)] bg-white px-3 text-sm font-bold text-[#0e241d] transition hover:border-[#15803d] hover:text-[#15803d]"
          >
            {p}
          </Link>
        )
      )}

      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#0e241d] transition hover:border-[#15803d] hover:text-[#15803d]"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
