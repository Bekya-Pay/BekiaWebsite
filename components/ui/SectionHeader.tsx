import Reveal from "./Reveal";

/** Section heading (the small eyebrow label was removed; index/eyebrow props are accepted but unused). */
export default function SectionHeader({
  title,
  body,
  tone = "light",
}: {
  index?: number;
  eyebrow?: string;
  title: string;
  body?: string;
  tone?: "light" | "dark";
}) {
  const muted = tone === "dark" ? "text-white/60" : "text-muted";
  return (
    <Reveal className="mb-8 max-w-3xl md:mb-10">
      <h2 className="text-3xl leading-tight md:text-5xl">{title}</h2>
      {body && <p className={`mt-5 text-lg leading-relaxed ${muted}`}>{body}</p>}
    </Reveal>
  );
}
