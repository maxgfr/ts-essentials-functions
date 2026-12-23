import { ownKeys, setOwn } from './_ownProperties';
import { rebuild } from './_rebuild';

/**
 * Recursively removes properties matching default values (NaN, undefined, null, empty string)
 * from an object or array.
 *
 * @param obj - The object or array to clean
 * @param defaults - Values to remove (default: [undefined, null, NaN, ''])
 * @returns A new cleaned object (does not mutate input)
 *
 * @example
 * ```typescript
 * cleanObject({ a: 1, b: null, c: '', d: undefined });
 * // { a: 1 }
 *
 * cleanObject({ a: 1, b: null }, [null]);
 * // { a: 1 }
 * ```
 *
 * @remarks
 * - Class instances keep their prototype
 * - Circular and shared references lead to the cleaned object
 * - Built-in objects such as Date, Map or Set are kept as they are
 */
export function cleanObject(
  obj: Record<string, unknown>,
  defaults: unknown[] = [undefined, null, NaN, ''],
): Record<string, unknown> {
  if (!defaults.length) return { ...obj };

  const isDefault = (v: unknown) =>
    defaults.some((d) => (Number.isNaN(d) ? Number.isNaN(v) : Object.is(d, v)));

  return rebuild(obj, (source, copy, walk) => {
    if (Array.isArray(source)) {
      source.forEach((item) => {
        const value = walk(item);
        if (!isDefault(value)) copy.push(value);
      });
      return;
    }
    for (const key of ownKeys(source)) {
      const value = walk(source[key as string]);
      if (!isDefault(value)) setOwn(copy, key, value);
    }
  });
}
