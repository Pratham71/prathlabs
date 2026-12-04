"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CopyButton } from "@/components/CopyEmail";

export type SnippetTab = { label: string; lines: string[] };

// A copyable command, after Geist's and chatcn's Snippet: a `$` prompt per line, the command in the
// body font, a copy button, and tabs when there is more than one way to run it (arrow keys, Home and
// End move between tabs). Every tab's commands are in the HTML; only the chosen one is shown. Long
// commands scroll sideways inside the snippet, never the page.
export function Snippet({ tabs, lines, label = "command" }: { tabs?: SnippetTab[]; lines?: string[]; label?: string }) {
  const all = tabs ?? [{ label, lines: lines ?? [] }];
  const [sel, setSel] = useState(0);
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const many = all.length > 1;

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: all.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (keys[e.key] + all.length) % all.length;
    setSel(next);
    tabRefs.current[next]?.focus();
  };

  const text = all[sel].lines.join("\n");
  return (
    <div className="snippet">
      <div className="snippet-head">
        {many ? (
          <div role="tablist" aria-label={label} className="snippet-tabs" onKeyDown={onKey}>
            {all.map((t, i) => (
              <button
                key={t.label}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={i === sel}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={i === sel ? 0 : -1}
                onClick={() => setSel(i)}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="snippet-label muted">{all[0].label}</span>
        )}
        <CopyButton text={text} label={`Copy ${many ? all[sel].label + " " : ""}command`} className="copy snippet-copy" />
      </div>
      {all.map((t, i) => (
        <div
          key={t.label}
          className="snippet-body"
          role={many ? "tabpanel" : undefined}
          id={`${id}-panel-${i}`}
          aria-labelledby={many ? `${id}-tab-${i}` : undefined}
          hidden={i !== sel}
          tabIndex={0}
        >
          <pre>
            {t.lines.map((l, k) => (
              <span key={k} className="snippet-line">
                <span className="snippet-ps" aria-hidden="true">
                  ${" "}
                </span>
                <code>{l}</code>
                {"\n"}
              </span>
            ))}
          </pre>
        </div>
      ))}
    </div>
  );
}
