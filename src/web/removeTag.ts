/**
 * Strips simple HTML tags from a string.
 *
 * **WARNING: NOT suitable for XSS prevention. Use DOMPurify for sanitization.**
 *
 * @param text - The input string containing HTML tags
 * @returns The string with HTML tags removed
 *
 * @example
 * ```typescript
 * stripSimpleHtmlTags('<p>Hello <b>world</b></p>');
 * // 'Hello world'
 * ```
 */
export function stripSimpleHtmlTags(text: string): string {
  // Searched by position: a regular expression starts again from every `<` of a
  // text that closes none, and takes minutes on a long one.
  let out = '';
  let from = 0;
  for (;;) {
    const open = text.indexOf('<', from);
    const close = open === -1 ? -1 : text.indexOf('>', open + 1);
    if (close === -1) return out + text.slice(from);
    out += text.slice(from, open);
    from = close + 1;
  }
}

/**
 * @deprecated Use `stripSimpleHtmlTags` instead. This alias will be removed in v3.0.0.
 */
export const removeTag = stripSimpleHtmlTags;
