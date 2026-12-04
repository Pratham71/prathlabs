"use client";

import { useRef, type CSSProperties } from "react";
import { inked } from "@/lib/dither";
import { reducedMotion, useReveal } from "@/lib/reveal";

export type Stat = { label: string; value: number | string; note?: string };

const fmt = (n: number) => n.toLocaleString("en-US");

// VERSIONS: a tight grid of stat cells (after HorizonX's Bloom widgets) and the repo's languages as an
// ordered-dither bar (after amicro's dither charts, like the heatmap): ink density per segment, plus a
// legend with percentages so colour never carries it alone. When it scrolls into view the cells rise
// in turn and their numbers count up once; the server-rendered final numbers are what no-JS and
// reduced motion see.
export function Versions({ stats, languages, slug }: { stats: Stat[]; languages?: { name: string; share: number }[]; slug: string }) {
  const nums = useRef<(HTMLElement | null)[]>([]);
  const ref = useReveal<HTMLDivElement>(() => {
    if (reducedMotion()) return;
    const t0 = performance.now();
    const DUR = 400;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / DUR);
      const e = 1 - Math.pow(1 - k, 3);
      stats.forEach((s, i) => {
        const el = nums.current[i];
        if (el && typeof s.value === "number") el.textContent = fmt(Math.round(s.value * e));
      });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  return (
    <div ref={ref} className="versions">
      {stats.length > 0 && (
        <dl className="stats">
          {stats.map((s, i) => (
            <div key={s.label} className="stat" style={{ "--i": i } as CSSProperties}>
              <dt className="muted">{s.label}</dt>
              <dd>
                <span
                  className="stat-v"
                  ref={(el) => {
                    nums.current[i] = el;
                  }}
                >
                  {typeof s.value === "number" ? fmt(s.value) : s.value}
                </span>
                {s.note && <span className="stat-note muted"> {s.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {languages && languages.length > 0 && <LangBar languages={languages} slug={slug} />}
    </div>
  );
}

// Ink levels by rank: the largest language is solid, then each one lighter (16, 12, 8, 5, 2 of 16 dots).
const LEVELS = [4, 3, 2, 1.25, 0.5];

function pattern(level: number) {
  const dots: [number, number][] = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (inked(level, x, y)) dots.push([x * 2, y * 2]);
  return dots;
}

function LangBar({ languages, slug }: { languages: { name: string; share: number }[]; slug: string }) {
  const pct = (s: number) => (s >= 0.1 ? Math.round(s * 100) : Math.round(s * 1000) / 10);
  // where each segment starts, in percent; the inner starts double as the 2px gaps
  const starts = languages.map((_, i) => languages.slice(0, i).reduce((a, l) => a + l.share * 100, 0));
  const edges = starts.slice(1);
  return (
    <figure className="langs">
      <svg className="lang-bar" width="100%" height="14" aria-hidden="true">
        <defs>
          {languages.map((l, i) => (
            <pattern key={l.name} id={`lang-${slug}-${i}`} width="8" height="8" patternUnits="userSpaceOnUse">
              {pattern(LEVELS[i] ?? 0.5).map(([px, py]) => (
                <rect key={`${px}-${py}`} x={px} y={py} width="2" height="2" />
              ))}
            </pattern>
          ))}
        </defs>
        {languages.map((l, i) => (
          <rect key={l.name} x={`${starts[i]}%`} y={0} width={`${l.share * 100}%`} height={14} fill={`url(#lang-${slug}-${i})`} />
        ))}
        {/* 2px of page between segments */}
        {edges.map((e) => (
          <rect key={e} x={`${e}%`} y={0} width={2} height={14} className="lang-gap" />
        ))}
      </svg>
      <figcaption>
        <ul className="lang-key">
          {languages.map((l, i) => (
            <li key={l.name}>
              <svg width="12" height="12" viewBox="0 0 8 8" aria-hidden="true">
                <rect width="8" height="8" fill={`url(#lang-${slug}-${i})`} />
              </svg>
              {l.name} <span className="muted">{pct(l.share)}%</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
