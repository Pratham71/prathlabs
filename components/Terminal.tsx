"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { useReveal } from "@/lib/reveal";

const noop = () => () => {};

// A command and its real output (after chatcn's and Magic UI's Terminal): the header shows the
// command and, when the source gives one, its exit status. The output streams in line by line once
// it scrolls into view (about a second in all), and can be replayed. The full output is always in
// the HTML; reduced motion, no JS and crawlers get it as is. With no `cmd`, it shows output only.
export function Terminal({ cmd, exit, out, label = "output" }: { cmd?: string; exit?: number; out: string; label?: string }) {
  const lines = out.replace(/\n$/, "").split("\n");
  const ref = useReveal<HTMLElement>();
  const js = useSyncExternalStore(noop, () => true, () => false);
  const gap = Math.min(90, Math.round(850 / lines.length)); // ms between lines: ~1s for the whole run
  const total = gap * lines.length + 160;

  const replay = () => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-reveal", "armed");
    void el.offsetWidth; // restart the CSS animations
    el.setAttribute("data-reveal", "on");
  };

  return (
    <figure ref={ref} className="tc" style={{ "--gap": `${gap}ms`, "--total": `${total}ms` } as CSSProperties}>
      <figcaption className="tc-head">
        <span className="tc-cmd">
          {cmd ? (
            <>
              <span className="tc-ps" aria-hidden="true">
                $
              </span>{" "}
              <code>{cmd}</code>
            </>
          ) : (
            <span className="muted">{label}</span>
          )}
        </span>
        {exit !== undefined && (
          <span className="tc-exit" data-ok={exit === 0 || undefined}>
            <span className="tc-running" aria-hidden="true">
              running
            </span>
            <span className="tc-done">
              {exit === 0 ? (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <circle cx="5" cy="5" r="4" fill="var(--ok)" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 2 8 8M8 2 2 8" stroke="var(--text)" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
              exit {exit}
            </span>
          </span>
        )}
        {js && (
          <button type="button" className="tc-replay" onClick={replay} aria-label={cmd ? `Replay ${cmd}` : "Replay output"}>
            replay
          </button>
        )}
      </figcaption>
      <pre className="tc-out" tabIndex={0}>
        {lines.map((l, i) => (
          <span key={i} className="tc-line" style={{ "--i": i } as CSSProperties}>
            {l || " "}
          </span>
        ))}
      </pre>
    </figure>
  );
}
