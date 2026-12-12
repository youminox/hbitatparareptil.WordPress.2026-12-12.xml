import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/content";

export default function ArticleCard({
  article,
  categoryName,
  showImage = true,
}: {
  article: ArticleIndexEntry;
  categoryName?: string;
  showImage?: boolean;
}) {
  const hasImg = showImage && Boolean(article.image?.src);
  const badgeLabel = article.type === "transactional" ? "Comparativa" : "Guía técnica";

  return (
    <Link
      href={article.path}
      className="card spot group flex h-full flex-col overflow-hidden"
    >
      {hasImg && article.image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0e241d]">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-[#071611]/85 px-2.5 py-1 text-[11px] font-bold text-[#bef264]">
            {badgeLabel}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0f5f2e]">
          <span>{categoryName || article.category.replace(/-/g, " ")}</span>
          {!hasImg && (
            <>
              <span aria-hidden>·</span>
              <span className="rounded-full bg-[#eef7f1] px-2 py-0.5 text-[10px] text-[#0e241d]">
                {badgeLabel}
              </span>
            </>
          )}
          <span aria-hidden>·</span>
          <span className="text-[var(--muted)]">{article.readingMinutes} min</span>
        </div>

        <h3 className="mt-2.5 font-display text-lg font-extrabold leading-snug text-[#0e241d] transition group-hover:text-[#15803d]">
          {article.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">
          {article.excerpt}
        </p>

        <span className="mt-auto pt-4 text-xs font-extrabold text-[#15803d] group-hover:underline">
          Leer guía completa →
        </span>
      </div>
    </Link>
  );
}
