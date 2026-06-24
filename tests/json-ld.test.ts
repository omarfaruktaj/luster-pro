import { describe, it, expect } from "vitest";
import { jsonLd } from "@/lib/json-ld";

/**
 * JSON-LD XSS hardening tests. `JSON.stringify` does NOT escape `<`, so an
 * attacker-controlled string containing `</script><script>alert(1)</script>`
 * would break out of an inline <script type="application/ld+json"> tag and
 * execute. `jsonLd()` must neutralize that.
 */
describe("jsonLd", () => {
  it("escapes < so script-tag breakout is impossible", () => {
    const malicious = { name: "</script><script>alert(1)</script>" };
    const out = jsonLd(malicious);
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c");
  });

  it("still produces valid JSON semantics", () => {
    const out = jsonLd({ a: 1, b: "x" });
    expect(JSON.parse(out)).toEqual({ a: 1, b: "x" });
  });

  it("escapes U+2028 / U+2029 line separators", () => {
    const out = jsonLd({ a: "x\u2028y\u2029z" });
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
  });

  it("handles nested objects and arrays", () => {
    const out = jsonLd({ list: [{ title: "<b>" }] });
    expect(out).toContain("\\u003c");
    expect(JSON.parse(out)).toEqual({ list: [{ title: "<b>" }] });
  });
});
