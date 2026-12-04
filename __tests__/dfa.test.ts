import { ENDS_IN_01, runDfa } from "@/lib/dfa";

describe("the ends-in-01 DFA on the kleene-star page", () => {
  it("accepts binary strings ending in 01, like the sample's test word", () => {
    for (const w of ["1101", "01", "0001", "10101"]) expect(runDfa(ENDS_IN_01, w).accepted).toBe(true);
    expect(runDfa(ENDS_IN_01, "1101").end).toBe("{a,c}");
  });
  it("rejects everything else, including the empty string", () => {
    for (const w of ["", "0", "1", "110", "011", "1100", "0110"]) expect(runDfa(ENDS_IN_01, w).accepted).toBe(false);
    expect(runDfa(ENDS_IN_01, "").steps).toEqual([]);
  });
  it("records one step per symbol, the way kstar's trace does", () => {
    expect(runDfa(ENDS_IN_01, "1101").steps).toEqual([
      { step: 1, symbol: "1", from: "{a}", to: "{a}" },
      { step: 2, symbol: "1", from: "{a}", to: "{a}" },
      { step: 3, symbol: "0", from: "{a}", to: "{a,b}" },
      { step: 4, symbol: "1", from: "{a,b}", to: "{a,c}" },
    ]);
  });
  it("agrees with the brute-force definition on every word up to length 8", () => {
    for (let n = 0; n <= 8; n++)
      for (let i = 0; i < 1 << n; i++) {
        const w = n ? i.toString(2).padStart(n, "0") : "";
        expect(runDfa(ENDS_IN_01, w).accepted).toBe(w.endsWith("01"));
      }
  });
  it("stops and rejects on a symbol outside the alphabet", () => {
    expect(runDfa(ENDS_IN_01, "01x").accepted).toBe(false);
  });
});
