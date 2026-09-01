import { describe, expect, it } from "vitest";
import { escapeCell, toCsv } from "./csv";

describe("admin CSV export", () => {
  it("neutralises cells a spreadsheet would run as a formula", () => {
    for (const value of ["=1+1", "+919900001001", "-2", "@SUM(A1)", "  =cmd", "\tx"]) {
      expect(escapeCell(value).startsWith("\"'")).toBe(true);
    }
    expect(escapeCell("Panaji")).toBe('"Panaji"');
  });

  it("quotes commas, quotes and new lines, and leaves empty values empty", () => {
    const csv = toCsv([{ a: 'say "hi", then\nleave', b: null }], [
      { header: "A", value: (r) => r.a },
      { header: "B", value: (r) => r.b },
    ]);
    expect(csv).toBe('"A","B"\r\n"say ""hi"", then\nleave",""');
  });
});
