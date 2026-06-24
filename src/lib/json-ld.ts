/**
 * Safe JSON-LD serialization for inline <script type="application/ld+json"> tags.
 *
 * JSON.stringify does NOT escape `<` by default, so a string containing
 * `</script>` would terminate the script element early and allow XSS.
 * This helper escapes `<` (and the U+2028/U+2029 line separators that break
 * JS parsers) so the output is safe to embed in an HTML <script> tag.
 *
 * @see skills/next-best-practices/scripts.md — inline scripts
 */
export function jsonLd(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
