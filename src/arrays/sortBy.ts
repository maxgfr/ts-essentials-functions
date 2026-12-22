type SortKey = string | number | bigint | boolean | Date | null | undefined;

const isMissing = (key: SortKey): boolean =>
  key === null ||
  key === undefined ||
  Number.isNaN(key instanceof Date ? key.getTime() : key);

/**
 * Sorts an array by the key that a function derives from each element.
 *
 * @template T - The element type
 * @param array - The array to sort
 * @param keyFn - Function to extract the key to sort by
 * @param direction - 'asc' (default) or 'desc'
 * @returns A new sorted array
 *
 * @example
 * ```typescript
 * const users = [
 *   { name: 'Alice', age: 30 },
 *   { name: 'Bob', age: 25 },
 * ];
 * sortBy(users, (u) => u.age); // [{ name: 'Bob', age: 25 }, { name: 'Alice', age: 30 }]
 * sortBy([1, 10, 2], (n) => n, 'desc'); // [10, 2, 1]
 * ```
 *
 * @throws {TypeError} When first argument is not an array
 * @throws {TypeError} When second argument is not a function
 *
 * @remarks
 * - Numbers sort by value, and strings by code unit
 * - Elements with equal keys keep their order
 * - Elements whose key is null, undefined, NaN or an invalid Date come last
 */
export function sortBy<T>(
  array: T[],
  keyFn: (item: T) => SortKey,
  direction: 'asc' | 'desc' = 'asc',
): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('First argument must be an array');
  }
  if (typeof keyFn !== 'function') {
    throw new TypeError('Second argument must be a function');
  }

  const sign = direction === 'desc' ? -1 : 1;

  return array
    .map((item) => {
      const key = keyFn(item);
      return { item, key, missing: isMissing(key) };
    })
    .sort((a, b) => {
      if (a.missing || b.missing) {
        return Number(a.missing) - Number(b.missing);
      }
      if (a.key! < b.key!) return -sign;
      if (a.key! > b.key!) return sign;
      return 0;
    })
    .map(({ item }) => item);
}
