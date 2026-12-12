import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export interface Crumb {
  name: string;
  href: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const full = [{ name: "Inicio", href: "/" }, ...items];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: full.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      item: `${SITE_URL}${c.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
        {full.map((c, idx) => {
          const last = idx === full.length - 1;
          return (
            <span key={c.href} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span aria-hidden className="text-[#9bb8a8]">/</span>}
              {last ? (
                <span className="text-[var(--rh-ink)] line-clamp-1">{c.name}</span>
              ) : (
                <Link href={c.href} className="hover:text-[#15803d] hover:underline">
                  {c.name}
                </Link>
              )}
            </span>
          );
        })}
      </nav>
    </>
  );
}
