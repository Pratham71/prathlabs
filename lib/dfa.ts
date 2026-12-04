// A deterministic finite automaton as plain data, and the few lines that run one. The kleene-star page
// uses it for the minimal DFA its README sample prints (kstar's output, copied as a table below).
export type Dfa = {
  states: string[];
  alphabet: string[];
  start: string;
  accept: string[];
  delta: Record<string, Record<string, string>>; // delta[state][symbol] = next state
};

// `kstar run ends_in_01.kstar` prints this table for minimize(EndsIn01) (kleene-star README):
//           | 0     | 1
// ->  {a}   | {a,b} | {a}
//     {a,b} | {a,b} | {a,c}
//    *{a,c} | {a,b} | {a}
export const ENDS_IN_01: Dfa = {
  states: ["{a}", "{a,b}", "{a,c}"],
  alphabet: ["0", "1"],
  start: "{a}",
  accept: ["{a,c}"],
  delta: {
    "{a}": { "0": "{a,b}", "1": "{a}" },
    "{a,b}": { "0": "{a,b}", "1": "{a,c}" },
    "{a,c}": { "0": "{a,b}", "1": "{a}" },
  },
};

export type Step = { step: number; symbol: string; from: string; to: string };
export type Run = { steps: Step[]; end: string; accepted: boolean };

// Consumes the word one symbol at a time. A symbol with no move (outside the alphabet) stops the run
// and rejects, like a word the machine can't read.
export function runDfa(d: Dfa, word: string): Run {
  const steps: Step[] = [];
  let at = d.start;
  for (const symbol of word) {
    const to = d.delta[at]?.[symbol];
    if (!to) return { steps, end: at, accepted: false };
    steps.push({ step: steps.length + 1, symbol, from: at, to });
    at = to;
  }
  return { steps, end: at, accepted: d.accept.includes(at) };
}
