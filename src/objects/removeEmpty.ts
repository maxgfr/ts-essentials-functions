import { copyOwn, ownKeys, setOwn } from './_ownProperties';
import { rebuild } from './_rebuild';

/**
 * Recursively removes undefined fields from an object.
 *
 * @param obj - The source object
 * @param visited - Objects to leave as they are (default: none)
 * @returns A new object without undefined fields (does not mutate input)
 *
 * @example
 * ```typescript
 * removeEmptyFieldObject({ a: 1, b: undefined, c: { d: undefined, e: 2 } });
 * // { a: 1, c: { e: 2 } }
 * ```
 *
 * @remarks
 * - Arrays stay arrays, and keep their undefined items
 * - Class instances keep their prototype
 * - Circular and shared references lead to the new object
 * - Built-in objects such as Date, Map or Set are kept as they are
 */
export const removeEmptyFieldObject = (
  obj: Record<string, any>,
  visited = new WeakSet(),
): Record<string, any> =>
  rebuild(
    obj,
    (source, copy, walk) => {
      if (Array.isArray(source)) {
        copyOwn(source, copy, walk);
        return;
      }
      for (const key of ownKeys(source)) {
        if (source[key as string] !== undefined) {
          setOwn(copy, key, walk(source[key as string]));
        }
      }
    },
    visited,
  );
