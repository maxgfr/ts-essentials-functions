import { hasObjectNullOrUndefined } from '../objects';

/**
 * Checks if an array (potentially nested with objects) contains any null, undefined, or NaN values.
 *
 * @param array - The array to check
 * @returns True if any null, undefined, or NaN value is found
 *
 * @example
 * ```typescript
 * detectNullOrUndefinedOrNaNInArray([1, 2, null]); // true
 * detectNullOrUndefinedOrNaNInArray([1, 2, 3]); // false
 * detectNullOrUndefinedOrNaNInArray([{ a: undefined }]); // true
 * ```
 */
export const detectNullOrUndefinedOrNaNInArray = (array: unknown[]): boolean =>
  array.some((item) => hasObjectNullOrUndefined(item));
