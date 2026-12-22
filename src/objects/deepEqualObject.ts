const tagOf = (value: object): string => Object.prototype.toString.call(value);

const equalMaps = (
  a: Map<unknown, unknown>,
  b: Map<unknown, unknown>,
  visited: WeakMap<object, WeakSet<object>>,
): boolean =>
  a.size === b.size &&
  [...a].every(
    ([key, value]) => b.has(key) && equalValues(value, b.get(key), visited),
  );

const equalSets = (
  a: Set<unknown>,
  b: Set<unknown>,
  visited: WeakMap<object, WeakSet<object>>,
): boolean => {
  if (a.size !== b.size) return false;

  // Every item of b may match only one item of a
  const candidates = [...b].filter((item) => !a.has(item));
  return [...a]
    .filter((item) => !b.has(item))
    .every((item) => {
      const index = candidates.findIndex((candidate) =>
        equalValues(item, candidate, visited),
      );
      if (index === -1) return false;
      candidates.splice(index, 1);
      return true;
    });
};

const equalKeys = (
  a: Record<string, unknown>,
  b: Record<string, unknown>,
  visited: WeakMap<object, WeakSet<object>>,
): boolean => {
  const aKeys = Object.keys(a);
  return (
    aKeys.length === Object.keys(b).length &&
    aKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(b, key) &&
        equalValues(a[key], b[key], visited),
    )
  );
};

const equalObjects = (
  a: object,
  b: object,
  visited: WeakMap<object, WeakSet<object>>,
): boolean => {
  if (tagOf(a) !== tagOf(b)) return false;

  if (a instanceof Date && b instanceof Date) {
    return Object.is(a.getTime(), b.getTime());
  }
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.source === b.source && a.flags === b.flags;
  }
  if (a instanceof Map && b instanceof Map) {
    return equalMaps(a, b, visited);
  }
  if (a instanceof Set && b instanceof Set) {
    return equalSets(a, b, visited);
  }
  if (a instanceof Error && b instanceof Error) {
    if (a.name !== b.name || a.message !== b.message) return false;
  }
  return equalKeys(
    a as Record<string, unknown>,
    b as Record<string, unknown>,
    visited,
  );
};

function equalValues(
  a: unknown,
  b: unknown,
  visited: WeakMap<object, WeakSet<object>>,
): boolean {
  if (
    a === null ||
    b === null ||
    typeof a !== 'object' ||
    typeof b !== 'object'
  ) {
    return Object.is(a, b);
  }
  if (a === b) return true;

  // The same pair met again while it is being compared: a circular reference
  const partners = visited.get(a) ?? new WeakSet<object>();
  if (partners.has(b)) return true;
  visited.set(a, partners.add(b));

  const equal = equalObjects(a, b, visited);
  partners.delete(b);
  return equal;
}

/**
 * Performs a deep equality comparison between two objects.
 *
 * @param a - The first object
 * @param b - The second object
 * @param visited - Internal WeakMap for circular reference protection
 * @returns True if the objects are deeply equal
 *
 * @example
 * ```typescript
 * deepEqualObject({ a: { b: 1 } }, { a: { b: 1 } }); // true
 * deepEqualObject({ a: 1 }, { a: 2 }); // false
 * ```
 *
 * @remarks
 * - Handles circular references safely
 * - Compares primitives with Object.is
 * - Compares the content of Date, RegExp, Map, Set and Error objects
 * - Null-safe: null !== {}
 */
export const deepEqualObject = (
  a: Record<string, unknown>,
  b: Record<string, unknown>,
  visited: WeakMap<object, WeakSet<object>> = new WeakMap(),
): boolean => equalValues(a, b, visited);
