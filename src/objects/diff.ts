import { setOwn } from './_ownProperties';

// `in` would also find what every object inherits, such as `constructor`
const enumerableKeys = (object: object): Set<string> => {
  const keys = new Set<string>();
  for (const key in object) {
    keys.add(key);
  }
  return keys;
};

/**
 * Detects changes between two objects and returns a partial object
 * containing keys that differ between obj1 and obj2.
 *
 * @template T - The object type
 * @param obj1 - The first object
 * @param obj2 - The second object
 * @returns An object containing keys and values that differ
 *
 * @example
 * ```typescript
 * const diff = diffObject({ a: 1, b: 2 }, { a: 1, b: 3 });
 * // Returns { b: 2 } - b differs, value from obj1
 * ```
 *
 * @remarks
 * - Uses Object.is for comparison (handles NaN correctly)
 * - Keys only in obj1 are included with obj1 values
 * - Keys only in obj2 are included with obj2 values
 * - Keys with different values are included with obj1 values
 */
export const diffObject = <T extends Record<string, unknown>>(
  obj1: T = {} as T,
  obj2: T = {} as T,
): Partial<T> => {
  const result: Partial<T> = {};
  const keys1 = enumerableKeys(obj1);
  const keys2 = enumerableKeys(obj2);

  for (const key of keys1) {
    if (!keys2.has(key) || !Object.is(obj1[key], obj2[key])) {
      setOwn(result, key, obj1[key]);
    }
  }

  for (const key of keys2) {
    if (!keys1.has(key)) {
      setOwn(result, key, obj2[key]);
    }
  }

  return result;
};
