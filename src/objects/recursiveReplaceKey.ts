import { isTraversable } from './_isTraversable';
import { copyOwn } from './_ownProperties';
import { rebuild } from './_rebuild';

/**
 * Recursively traverses an object and replaces string values that contain
 * a target word using a replacement mapping.
 *
 * @template T - The object type
 * @param object - The source object to process
 * @param objectKeysToReplace - Mapping of substrings to their replacements
 * @param wordToDetect - The word that triggers replacement
 * @param visited - Objects to leave as they are (default: none)
 * @returns A new object with replacements applied (does not mutate input)
 *
 * @example
 * ```typescript
 * const obj = { url: 'http://old.example.com', nested: { link: 'http://old.example.com/page' } };
 * const result = recursiveReplaceKey(obj, { 'old.example.com': 'new.example.com' }, 'old');
 * // { url: 'new.example.com', nested: { link: 'new.example.com' } }
 * ```
 *
 * @remarks
 * - Does not mutate the input object
 * - Circular and shared references lead to the new object
 * - Arrays stay arrays, and class instances keep their prototype
 * - Built-in objects such as Date, Map or Set are kept as they are
 */
export const recursiveReplaceKey = <T extends Record<string, any>>(
  object: T,
  objectKeysToReplace: Record<string, string>,
  wordToDetect: string,
  visited = new WeakSet(),
): T => {
  if (!isTraversable(object)) {
    return object;
  }

  const replace = (text: string): string => {
    if (!text.includes(wordToDetect)) return text;
    const match = Object.entries(objectKeysToReplace).find(([keyToReplace]) =>
      text.includes(keyToReplace),
    );
    return match ? match[1] : text;
  };

  return rebuild(
    object,
    (source, copy, walk) =>
      copyOwn(source, copy, (value) =>
        typeof value === 'string' ? replace(value) : walk(value),
      ),
    visited,
  );
};
