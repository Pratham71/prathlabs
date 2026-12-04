"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ENDS_IN_01, runDfa } from "@/lib/dfa";
import { inked } from "@/lib/dither";
import { reducedMotion, useReveal } from "@/lib/reveal";

const D = ENDS_IN_01;
const MAX = 12; // symbols; keeps the trace table short
const STEP_MS = 320;

// Where things sit in the drawing (viewBox units). Labels are 16 units tall, so they stay at least
// 12px at a phone's width.
const R = 32;
const AT: Record<string, [number, number]> = { "{a}": [60, 100], "{a,b}": [205, 100], "{a,c}": [350, 100] };
// One drawn edge per move in the table: key `${from}|${symbol}`.
const EDGES: { key: string; d: string; label: [number, number] }[] = [
  { key: "{a}|1", d: "M46 71C26 18 94 18 74 71", label: [60, 13] },
  { key: "{a}|0", d: "M92 100L171 100", label: [131, 89] },
  { key: "{a,b}|0", d: "M191 71C171 18 239 18 219 71", label: [205, 13] },
  { key: "{a,b}|1", d: "M232 84Q277 50 323 84", label: [277, 54] },
  { key: "{a,c}|0", d: "M323 116Q277 150 232 116", label: [277, 147] },
  { key: "{a,c}|1", d: "M338 130Q205 232 72 130", label: [205, 198] },
];

// The 4x4 Bayer dots for the accepting state's fill, at 2px per dot (lib/dither, like the heatmap).
const DOTS: [number, number][] = [];
for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (inked(1.5, x, y)) DOTS.push([x * 2, y * 2]);

// The minimal DFA from kleene-star's README sample, run in the browser: type a word of 0s and 1s and
// watch it move state to state, with the trace kstar's `trace` prints. Keyboard: the input and the
// step / run buttons; the result is announced politely. Reduced motion: no stepping, just the result.
export function Automaton() {
  const id = useId().replace(/:/g, "");
  const [word, setWord] = useState("1101");
  const [pos, setPos] = useState(4); // symbols consumed; the server renders the finished run
  const timer = useRef(0);

  const stop = () => clearInterval(timer.current);
  const play = (w: string) => {
    stop();
    if (reducedMotion()) return setPos(w.length);
    setPos(0);
    let p = 0;
    timer.current = window.setInterval(() => {
      p++;
      setPos(p);
      if (p >= w.length) stop();
    }, STEP_MS);
  };
  const ref = useReveal<HTMLElement>(() => play(word));
  useEffect(() => () => clearInterval(timer.current), []);

  const run = runDfa(D, word);
  const steps = run.steps;
  const done = pos >= word.length;
  const state = pos === 0 ? D.start : steps[pos - 1].to;
  const taken = pos > 0 ? `${steps[pos - 1].from}|${steps[pos - 1].symbol}` : null;
  const accepted = done && D.accept.includes(state);
  const said = word === "" ? "the empty string" : word;

  return (
    <figure ref={ref} className="dfa">
      <div className="dfa-stage">
        <svg viewBox="0 0 410 210" role="img" aria-labelledby={`${id}-desc`} className="dfa-svg">
          <desc id={`${id}-desc`}>
            State diagram of the minimal DFA: three states, {"{a}"} (start), {"{a,b}"} and {"{a,c}"} (accepting). On 0 every
            state goes to {"{a,b}"}. On 1, {"{a,b}"} goes to {"{a,c}"} and the other two go to {"{a}"}.
          </desc>
          <defs>
            <pattern id={`${id}-grid`} width="10" height="10" patternUnits="userSpaceOnUse">
              <rect x="4.5" y="4.5" width="1" height="1" className="dfa-dot" />
            </pattern>
            {(["off", "on"] as const).map((k) => (
              <pattern key={k} id={`${id}-dith-${k}`} width="8" height="8" patternUnits="userSpaceOnUse" className={`dfa-dith dfa-dith--${k}`}>
                {DOTS.map(([x, y]) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" />
                ))}
              </pattern>
            ))}
            {(["off", "on"] as const).map((k) => (
              <marker key={k} id={`${id}-arr-${k}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0L8 4L0 8z" className={`dfa-head dfa-head--${k}`} />
              </marker>
            ))}
          </defs>
          {/* the dot-matrix ground the machine sits on */}
          <rect width="410" height="210" fill={`url(#${id}-grid)`} />
          <path d="M4 100H26" className="dfa-edge" markerEnd={`url(#${id}-arr-off)`} />
          {EDGES.map((e) => {
            const [from, sym] = e.key.split("|");
            const on = e.key === taken;
            return (
              <g key={e.key} className="dfa-move" data-on={on || undefined}>
                <path d={e.d} className="dfa-edge" markerEnd={`url(#${id}-arr-off)`} />
                {/* the edge just taken: traced over in the accent, restarted on every step */}
                {on && <path key={`${word}-${pos}`} d={e.d} pathLength={1} className="dfa-trace" markerEnd={`url(#${id}-arr-on)`} />}
                <text x={e.label[0]} y={e.label[1]} className="dfa-label" aria-hidden="true">
                  {sym}
                </text>
                <title>{`${from} on ${sym}`}</title>
              </g>
            );
          })}
          {D.states.map((s) => {
            const [x, y] = AT[s];
            const live = s === state;
            const acc = D.accept.includes(s);
            return (
              <g key={s} className="dfa-state" data-live={live || undefined} data-accepted={(live && accepted) || undefined}>
                {/* accepting: a double ring, the band between dithered (in the accent once a run ends there) */}
                <circle cx={x} cy={y} r={R} className="dfa-ring" fill={acc ? `url(#${id}-dith-${live && accepted ? "on" : "off"})` : undefined} />
                {acc && <circle cx={x} cy={y} r={R - 6} className="dfa-ring dfa-ring--in" />}
                <text x={x} y={y} className="dfa-name">
                  {s}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="dfa-ctl">
        <label className="dfa-input">
          <span className="muted">word</span>
          <input
            value={word}
            inputMode="numeric"
            pattern="[01]*"
            maxLength={MAX}
            spellCheck={false}
            autoComplete="off"
            aria-describedby={`${id}-hint`}
            onChange={(e) => {
              stop();
              const w = e.target.value.replace(/[^01]/g, "").slice(0, MAX);
              setWord(w);
              setPos(w.length);
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => {
            stop();
            setPos((p) => (p >= word.length ? 0 : p + 1));
          }}
        >
          step
        </button>
        <button type="button" onClick={() => play(word)}>
          run
        </button>
        <span id={`${id}-hint`} className="muted dfa-hint">
          0s and 1s, up to {MAX}
        </span>
      </div>

      <p className="dfa-tape" aria-hidden="true">
        {word === "" ? (
          <span className="muted">(empty)</span>
        ) : (
          word.split("").map((c, i) => (
            <span key={i} data-at={i < pos ? "read" : i === pos && !done ? "head" : undefined}>
              {c}
            </span>
          ))
        )}
      </p>

      <p className="dfa-result" data-done={done || undefined}>
        {done ? (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              {accepted ? (
                <>
                  <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1" />
                  <circle cx="6" cy="6" r="2.5" fill="currentColor" />
                </>
              ) : (
                <path d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              )}
            </svg>
            <strong>{accepted ? "ACCEPTED" : "REJECTED"}</strong>
            <span className="muted">
              ended in {accepted ? "accepting" : "non-accepting"} state {state}
            </span>
          </>
        ) : (
          <span className="muted">
            reading {pos + 1} of {word.length}: in {state}
          </span>
        )}
      </p>
      <p className="sr-only" aria-live="polite">
        {done ? `${said}: ${accepted ? "accepted" : "rejected"}, ended in state ${state}` : ""}
      </p>

      <table className="dfa-trace-table">
        <caption className="sr-only">Trace of {said}</caption>
        <thead>
          <tr>
            <th scope="col">step</th>
            <th scope="col">symbol</th>
            <th scope="col">from</th>
            <th scope="col">to</th>
          </tr>
        </thead>
        <tbody>
          <tr data-row={pos === 0 ? "now" : "past"}>
            <td>0</td>
            <td>—</td>
            <td>—</td>
            <td>{D.start}</td>
          </tr>
          {steps.map((s) => (
            <tr key={s.step} data-row={s.step === pos ? "now" : s.step < pos ? "past" : "next"}>
              <td>{s.step}</td>
              <td>{s.symbol}</td>
              <td>{s.from}</td>
              <td>{s.to}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <figcaption>
        <span className="muted">fig.</span> the minimal DFA from the sample above, run in your browser by a few lines of
        TypeScript on this page, not by kstar itself. it accepts binary strings that end in 01.
      </figcaption>
    </figure>
  );
}
