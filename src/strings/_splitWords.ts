/**
 * Internal helper to split a string into words.
 * Handles camelCase, PascalCase, snake_case, kebab-case, and space-separated strings,
 * in any alphabet.
 *
 * @internal
 */
export function splitWords(str: string): string[] {
  const parts = str
    .normalize('NFC')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
  const words: string[] = [];

  for (const part of parts) {
    const matches = part.match(
      // The last group is for the scripts without upper and lower case
      /\p{Lu}{2,}(?=\p{Lu}\p{Ll}|\p{N}|$)|\p{Lu}?[\p{Ll}\p{M}]+|\p{Lu}+|\p{N}+|[\p{L}\p{M}]+?(?=[\p{Lu}\p{Ll}\p{N}]|$)/gu,
    );
    if (matches) {
      words.push(...matches);
    }
  }

  return words;
}
