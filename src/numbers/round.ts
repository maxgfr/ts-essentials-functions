// String(1e21) and String(1e-7) already carry an exponent, which has to be added up
const shiftDecimalPoint = (value: number, places: number): number => {
  const [digits, exponent = '0'] = String(value).split('e');
  return Number(`${digits}e${Number(exponent) + places}`);
};

/**
 * Rounds a number to a specified number of decimal places, avoiding floating point issues.
 *
 * @param value - The number to round
 * @param decimals - The number of decimal places
 * @returns The rounded number
 *
 * @example
 * ```typescript
 * round(1.005, 2); // 1.01 (not 1.00 like Math.round)
 * round(1.2345, 2); // 1.23
 * round(1.5, 0); // 2
 * ```
 *
 * @throws {TypeError} When value is not a valid number
 * @throws {RangeError} When decimals is not a non-negative integer
 *
 * @remarks
 * - Uses exponential notation to avoid floating point precision errors
 */
export function round(value: number, decimals: number): number {
  if (typeof value !== 'number' || isNaN(value)) {
    throw new TypeError('First argument must be a valid number');
  }
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new RangeError('decimals must be a non-negative integer');
  }

  if (!Number.isFinite(value)) {
    return value;
  }

  const shifted = shiftDecimalPoint(value, decimals);
  // Beyond this size a number has no digit left to round
  if (Math.abs(shifted) > Number.MAX_SAFE_INTEGER) {
    return value;
  }
  return shiftDecimalPoint(Math.round(shifted), -decimals);
}
