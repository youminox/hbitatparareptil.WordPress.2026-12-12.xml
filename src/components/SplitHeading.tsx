export default function SplitHeading({
  text,
  accent,
  className = "",
  as: Tag = "h2",
}: {
  text: string;
  accent?: { text: string; className?: string };
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  const words = text.trim().split(/\s+/);
  const accentWords = accent ? accent.text.trim().split(/\s+/) : [];

  return (
    <Tag className={`split ${className}`} data-split>
      {words.map((w, i) => (
        <span key={`w-${i}`} style={{ ["--i" as string]: i }}>
          {w}&nbsp;
        </span>
      ))}
      {accentWords.map((w, j) => (
        <span
          key={`a-${j}`}
          className={accent?.className || "text-[#15803d]"}
          style={{ ["--i" as string]: words.length + j }}
        >
          {w}
          {j < accentWords.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}
