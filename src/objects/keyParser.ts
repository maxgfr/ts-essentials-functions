import { copyOwn } from './_ownProperties';
import { rebuild } from './_rebuild';

/**
 * Recursively transforms all values for a specific key in an object using a function.
 *
 * @param keyToModify - The key whose values should be transformed
 * @param object - The source object
 * @param fn - The transformation function to apply to matching values
 * @param visited - Objects to leave as they are (default: none)
 * @returns A new object with transformed values (does not mutate input)
 *
 * @example
 * ```typescript
 * const obj = { name: 'hello', nested: { name: 'world' } };
 * objectKeyParser('name', obj, (v) => v.toUpperCase());
 * // { name: 'HELLO', nested: { name: 'WORLD' } }
 * ```
 *
 * @remarks
 * - Arrays stay arrays, and class instances keep their prototype
 * - Circular and shared references lead to the transformed object, and `fn` is
 *   called once for each object
 * - Built-in objects such as Date, Map or Set are kept as they are
 */
export const objectKeyParser = (
  keyToModify: string,
  object: Record<string, any>,
  fn: (value: string) => string,
  visited = new WeakSet(),
): Record<string, any> =>
  rebuild(
    object,
    (source, copy, walk) =>
      copyOwn(source, copy, (value, key) =>
        key === keyToModify ? fn(value) : walk(value),
      ),
    visited,
  );
