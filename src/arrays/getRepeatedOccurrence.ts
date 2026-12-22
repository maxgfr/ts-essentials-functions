/**
 * Counts the occurrences of each unique element in an array.
 *
 * @template T - The element type
 * @param arr - The input array
 * @returns A tuple of [uniqueElements, counts] where counts[i] is the count of uniqueElements[i]
 *
 * @example
 * ```typescript
 * getRepeatedOccurrenceArray([1, 2, 2, 3, 3, 3]);
 * // [[1, 2, 3], [1, 2, 3]]
 * ```
 *
 * @remarks
 * - Does not mutate the input array
 * - The unique elements come in the default sort order
 * - Objects are compared by reference
 */
export function getRepeatedOccurrenceArray<T>(arr: T[]): [T[], number[]] {
  const occurrences = new Map<T, number>();

  for (const item of [...arr].sort()) {
    occurrences.set(item, (occurrences.get(item) ?? 0) + 1);
  }

  return [[...occurrences.keys()], [...occurrences.values()]];
}
