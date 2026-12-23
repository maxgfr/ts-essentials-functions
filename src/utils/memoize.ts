/**
 * Creates a memoized version of a function that caches results based on arguments.
 *
 * @template T - The function type
 * @param fn - The function to memoize
 * @param keyFn - Derives the cache key from the arguments (default: JSON.stringify)
 * @returns A memoized version of the function
 *
 * @example
 * ```typescript
 * const expensiveCalc = memoize((n: number) => {
 *   // expensive computation
 *   return n * n;
 * });
 * expensiveCalc(5); // Computes and caches
 * expensiveCalc(5); // Returns cached result
 *
 * const fullName = memoize(
 *   (user: { id: number; first: string; last: string }) => `${user.first} ${user.last}`,
 *   (user) => user.id, // Only the id decides
 * );
 * ```
 *
 * @remarks
 * - JSON.stringify does not tell undefined, NaN, Infinity and null apart, nor two
 *   functions, two Map or two Set:
 *   give a keyFn when the arguments may hold them
 * - Cache persists for the lifetime of the memoized function
 */
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  keyFn: (...args: Parameters<T>) => unknown = (...args) =>
    JSON.stringify(args),
): T {
  const cache = new Map<unknown, ReturnType<T>>();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = keyFn(...args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}
