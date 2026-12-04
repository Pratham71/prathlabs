// A figure drawn in text (an ASCII diagram from a README), kept verbatim in a <pre> that scrolls
// sideways inside itself on phones. role="img" named by `alt`, so a screen reader hears what it shows
// instead of every box-drawing character. The site's font has no box-drawing glyphs, so each one sits
// in a 1ch cell: the fallback glyph shows, and the columns still line up.
export function TextFigure({ text, alt, caption, n }: { text: string; alt: string; caption: string; n?: number }) {
  return (
    <figure className="text-fig">
      <pre role="img" aria-label={alt} tabIndex={0}>
        {text
          .replace(/[ \t]+$/gm, "")
          .split(/([─-◿])/)
          .map((part, i) => (i % 2 ? <span key={i} className="box-ch">{part}</span> : part))}
      </pre>
      <figcaption>
        <span className="muted">fig.{n ?? ""}</span> {caption}
      </figcaption>
    </figure>
  );
}
