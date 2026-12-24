import { isTraversable } from './_isTraversable';
import { ownKeys } from './_ownProperties';

const tagOf = (value: object): string => Object.prototype.toString.call(value);

const textOf = (value: object): string =>
  typeof value.toString === 'function' ? value.toString() : '';

const hasBytes = (value: object): value is ArrayBuffer | DataView =>
  value instanceof ArrayBuffer || value instanceof DataView;

const bytesOf = (value: ArrayBuffer | DataView): Uint8Array =>
  value instanceof DataView
    ? new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
    : new Uint8Array(value);

/** Pairs of objects, whose comparison is remembered so that it runs once. */
class Pairs {
  private readonly partners = new WeakMap<object, Set<object>>();

  has(a: object, b: object): boolean {
    return this.partners.get(a)?.has(b) ?? false;
  }

  add(a: object, b: object): void {
    const partners = this.partners.get(a);
    if (partners) partners.add(b);
    else this.partners.set(a, new Set([b]));
  }

  delete(a: object, b: object): void {
    this.partners.get(a)?.delete(b);
  }
}

interface Comparison {
  /** Pairs found equal, or being compared: that is a circular reference */
  equal: Pairs;
  different: Pairs;
  /** The pairs of `equal`, in the order they came in */
  trail: [object, object][];
  /** Pairs that the caller declares equal */
  given: WeakMap<object, WeakSet<object>>;
}

const equalMaps = (
  a: Map<unknown, unknown>,
  b: Map<unknown, unknown>,
  comparison: Comparison,
): boolean =>
  a.size === b.size &&
  [...a].every(
    ([key, value]) => b.has(key) && equalValues(value, b.get(key), comparison),
  );

const equalSets = (
  a: Set<unknown>,
  b: Set<unknown>,
  comparison: Comparison,
): boolean => {
  if (a.size !== b.size) return false;

  // Every item of b may match only one item of a
  const candidates = [...b].filter((item) => !a.has(item));
  return [...a]
    .filter((item) => !b.has(item))
    .every((item) => {
      const index = candidates.findIndex((candidate) =>
        equalValues(item, candidate, comparison),
      );
      if (index === -1) return false;
      candidates.splice(index, 1);
      return true;
    });
};

const equalKeys = (
  a: Record<PropertyKey, unknown>,
  b: Record<PropertyKey, unknown>,
  comparison: Comparison,
): boolean => {
  const aKeys = ownKeys(a) as string[];
  return (
    aKeys.length === ownKeys(b).length &&
    aKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(b, key) &&
        equalValues(a[key], b[key], comparison),
    )
  );
};

/** Compares what an object holds outside of its own keys. */
const equalContents = (
  a: object,
  b: object,
  comparison: Comparison,
): boolean => {
  if (a instanceof Date && b instanceof Date) {
    return Object.is(a.getTime(), b.getTime());
  }
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.source === b.source && a.flags === b.flags;
  }
  if (a instanceof Map && b instanceof Map) {
    return equalMaps(a, b, comparison);
  }
  if (a instanceof Set && b instanceof Set) {
    return equalSets(a, b, comparison);
  }
  if (a instanceof Error && b instanceof Error) {
    if (a.name !== b.name || a.message !== b.message) return false;
  }
  if (hasBytes(a) && hasBytes(b)) {
    const [aBytes, bBytes] = [bytesOf(a), bytesOf(b)];
    return (
      aBytes.length === bBytes.length &&
      aBytes.every((byte, index) => byte === bBytes[index])
    );
  }
  // Other built-in objects, such as URL, have no key for what they hold, but
  // most of them write it as text
  return isTraversable(a) || textOf(a) === textOf(b);
};

const equalObjects = (a: object, b: object, comparison: Comparison): boolean =>
  tagOf(a) === tagOf(b) &&
  equalContents(a, b, comparison) &&
  equalKeys(
    a as Record<PropertyKey, unknown>,
    b as Record<PropertyKey, unknown>,
    comparison,
  );

function equalValues(a: unknown, b: unknown, comparison: Comparison): boolean {
  if (
    a === null ||
    b === null ||
    typeof a !== 'object' ||
    typeof b !== 'object'
  ) {
    return Object.is(a, b);
  }
  if (a === b) return true;

  const { equal, different, trail, given } = comparison;
  if (different.has(a, b)) return false;
  if (equal.has(a, b) || given.get(a)?.has(b)) return true;

  const start = trail.length;
  equal.add(a, b);
  trail.push([a, b]);
  if (equalObjects(a, b, comparison)) return true;

  // What was found equal since then may rest on this pair being equal. The items
  // of a Set are tried against several candidates, so a failure is not the end.
  for (const [x, y] of trail.splice(start)) equal.delete(x, y);
  different.add(a, b);
  return false;
}

/**
 * Performs a deep equality comparison between two objects.
 *
 * @param a - The first object
 * @param b - The second object
 * @param visited - Pairs of objects to consider equal (default: none)
 * @returns True if the objects are deeply equal
 *
 * @example
 * ```typescript
 * deepEqualObject({ a: { b: 1 } }, { a: { b: 1 } }); // true
 * deepEqualObject({ a: 1 }, { a: 2 }); // false
 * ```
 *
 * @remarks
 * - Handles circular and shared references safely, and compares a pair of
 *   objects only once
 * - Compares own enumerable properties, symbols included. The class is ignored
 * - Compares primitives with Object.is
 * - Compares the content of Date, RegExp, Map, Set, Error, ArrayBuffer and
 *   DataView objects, and the text of the other built-in objects, such as URL or URLSearchParams
 * - Null-safe: null !== {}
 */
export const deepEqualObject = (
  a: Record<string, unknown>,
  b: Record<string, unknown>,
  visited: WeakMap<object, WeakSet<object>> = new WeakMap(),
): boolean =>
  equalValues(a, b, {
    equal: new Pairs(),
    different: new Pairs(),
    trail: [],
    given: visited,
  });
