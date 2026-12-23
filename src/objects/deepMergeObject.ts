import { isTraversable } from './_isTraversable';
import { copyOwn, emptyCopy, ownKeys, setOwn } from './_ownProperties';

type AnyObject = Record<string, unknown>;

const isMergeable = (value: unknown): value is AnyObject =>
  isTraversable(value) && !Array.isArray(value);

const merge = (
  target: AnyObject,
  source: AnyObject,
  current: WeakMap<object, unknown>,
  merged: WeakMap<object, WeakMap<object, AnyObject>>,
): AnyObject => {
  // The source is being merged higher up: a circular reference
  if (current.has(source)) {
    return current.get(source) as AnyObject;
  }

  // The result depends on both objects, so it is remembered for the pair
  const results = merged.get(source) ?? new WeakMap<object, AnyObject>();
  merged.set(source, results);
  const known = results.get(target);
  if (known) {
    return known;
  }

  const result: AnyObject = emptyCopy(target);
  copyOwn(target, result);
  current.set(source, result);
  results.set(target, result);

  for (const key of ownKeys(source) as string[]) {
    // Never let a source bring this key in, even as an own property: assigning
    // the result to another object would replace its prototype
    if (key === '__proto__') {
      continue;
    }

    const targetVal = result[key];
    const sourceVal = source[key];

    setOwn(
      result,
      key,
      isMergeable(targetVal) && isMergeable(sourceVal)
        ? merge(targetVal, sourceVal, current, merged)
        : sourceVal,
    );
  }

  current.delete(source);
  return result;
};

/**
 * Deeply merges two objects, with source values overriding target values.
 *
 * @param target - The target object
 * @param source - The source object (overrides target)
 * @returns A new deeply merged object
 *
 * @example
 * ```typescript
 * const target = { a: 1, b: { c: 2, d: 3 } };
 * const source = { b: { c: 10 }, e: 4 };
 * deepMergeObject(target, source); // { a: 1, b: { c: 10, d: 3 }, e: 4 }
 * ```
 *
 * @throws {TypeError} When either argument is not an object
 *
 * @remarks
 * - Arrays are replaced, not concatenated
 * - Built-in objects such as Date, Map or Set are replaced, not merged
 * - Handles circular references, and merges a pair of objects only once
 * - The result has the prototype of the target
 * - A `__proto__` key of the source is ignored
 * - Neither input is mutated
 */
export function deepMergeObject<
  T extends Record<string, unknown>,
  U extends Record<string, unknown>,
>(
  target: T,
  source: U,
  visited: WeakMap<object, unknown> = new WeakMap(),
): T & U {
  if (typeof target !== 'object' || target === null || Array.isArray(target)) {
    throw new TypeError('First argument must be a plain object');
  }
  if (typeof source !== 'object' || source === null || Array.isArray(source)) {
    throw new TypeError('Second argument must be a plain object');
  }

  return merge(target, source, visited, new WeakMap()) as T & U;
}
