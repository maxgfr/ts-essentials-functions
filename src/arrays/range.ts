/**
 * Generates an array of numbers from start to end (exclusive).
 *
 * @param start - The start of the range
 * @param end - The end of the range (exclusive)
 * @param step - The step between values (default: 1 or -1 based on direction)
 * @returns An array of numbers
 *
 * @example
 * ```typescript
 * range(0, 5); // [0, 1, 2, 3, 4]
 * range(0, 10, 2); // [0, 2, 4, 6, 8]
 * range(5, 0, -1); // [5, 4, 3, 2, 1]
 * ```
 *
 * @throws {TypeError} When start or end is not a valid number
 * @throws {RangeError} When step is zero or has wrong sign for the direction
 *
 * @remarks
 * - With decimals, a value that only differs from the end by a rounding error
 *   counts as the end: range(0, 0.9, 0.3) stops at 0.6
 */
export function range(start: number, end: number, step?: number): number[] {
  if (typeof start !== 'number' || isNaN(start)) {
    throw new TypeError('start must be a valid number');
  }
  if (typeof end !== 'number' || isNaN(end)) {
    throw new TypeError('end must be a valid number');
  }

  if (start === end) {
    return [];
  }

  const direction = start < end ? 1 : -1;
  const s = step ?? direction;

  if (s === 0) {
    throw new RangeError('step must not be zero');
  }
  if ((direction > 0 && s < 0) || (direction < 0 && s > 0)) {
    throw new RangeError(
      'step sign must match the direction from start to end',
    );
  }

  // Work at a smaller scale when the distance exceeds the largest number
  const scale = Number.isFinite(end - start) ? 1 : 4;
  const from = start / scale;
  const to = end / scale;
  const by = s / scale;
  // Count the steps instead of adding them up, so that rounding errors do not
  // accumulate
  const valueAt = (i: number) => from + (i && i * by);

  // Integers are exact. Decimals carry the rounding error of the three numbers
  // and of both operations, which would let the excluded end in
  const noise = [start, end, s].every(Number.isInteger)
    ? 0
    : 4 * Number.EPSILON * Math.max(Math.abs(from), Math.abs(to));

  let length = Math.floor((to - from) / by);
  if (length < 1 || (to - valueAt(length)) * direction > noise) {
    length++;
  }

  return Array.from({ length }, (_, i) => valueAt(i) * scale);
}
