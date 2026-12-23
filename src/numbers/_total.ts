/**
 * Adds numbers up as `total * scale`.
 *
 * The scale is 1, unless finite numbers exceed the largest one on the way: they
 * are then divided by a power of 2 first, which costs them no digit.
 */
export const addUp = (numbers: number[]): { total: number; scale: number } => {
  const total = numbers.reduce((acc, n) => acc + n, 0);
  if (Number.isFinite(total) || !numbers.every(Number.isFinite)) {
    return { total, scale: 1 };
  }

  const scale = 2 ** Math.ceil(Math.log2(numbers.length));
  return { total: numbers.reduce((acc, n) => acc + n / scale, 0), scale };
};
