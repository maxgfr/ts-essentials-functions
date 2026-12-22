import { isTraversable } from './_isTraversable';

/**
 * Recursively transforms all values for a specific key in an object using a function.
 *
 * @param keyToModify - The key whose values should be transformed
 * @param object - The source object
 * @param fn - The transformation function to apply to matching values
 * @param visited - Internal WeakSet for circular reference protection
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
 * - Arrays stay arrays
 * - Built-in objects such as Date, Map or Set are kept as they are
 */
export const objectKeyParser = (
  keyToModify: string,
  object: Record<string, any>,
  fn: (value: string) => string,
  visited = new WeakSet(),
): Record<string, any> => {
  if (visited.has(object)) {
    return object;
  }
  visited.add(object);

  const result: Record<string, any> = Array.isArray(object) ? [] : {};

  for (const key of Object.keys(object)) {
    if (key === keyToModify) {
      result[key] = fn(object[key]);
    } else if (isTraversable(object[key])) {
      result[key] = objectKeyParser(keyToModify, object[key], fn, visited);
    } else {
      result[key] = object[key];
    }
  }

  visited.delete(object);
  return result;
};
