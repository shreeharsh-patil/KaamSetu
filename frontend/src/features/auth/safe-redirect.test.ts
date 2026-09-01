import { describe, expect, it } from "vitest";
import { safeRedirect } from "./safe-redirect";

describe("safeRedirect", () => {
  it("keeps a page of this site, with its query", () => {
    expect(safeRedirect("/customer/jobs/new?worker=abc&category=plumbing")).toBe("/customer/jobs/new?worker=abc&category=plumbing");
  });
  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", "evil", "", null])(
    "drops %s",
    (value) => expect(safeRedirect(value)).toBe("")
  );
});
