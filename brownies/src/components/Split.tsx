import type { ElementType } from "react";
/** Divide en palabras con máscara para reveals. Accesible: aria-label con el texto completo. */
export default function Split({ text, as: Tag = "span", className = "", wordClass = "" }: { text: string; as?: ElementType; className?: string; wordClass?: string }) {
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="mask mr-[.22em] last:mr-0"><span data-w className={wordClass}>{w}</span></span>
      ))}
    </Tag>
  );
}
