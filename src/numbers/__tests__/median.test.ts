import { median } from '../median';

describe('median', () => {
  it('should return the middle value of an odd count', () => {
    expect(median([10, 9, 1])).toBe(9);
    expect(median([5])).toBe(5);
  });

  it('should average the two middle values of an even count', () => {
    expect(median([10, 1, 3, 2])).toBe(2.5);
  });

  it('should handle negative numbers and duplicates', () => {
    expect(median([-1, -1, -10, 4])).toBe(-1);
  });

  it('should not mutate the input', () => {
    const input = [3, 1, 2];
    median(input);
    expect(input).toEqual([3, 1, 2]);
  });

  it('should throw for invalid input', () => {
    expect(() => median('x' as never)).toThrow(TypeError);
    expect(() => median([1, NaN])).toThrow(TypeError);
    expect(() => median([])).toThrow(RangeError);
  });
});

describe('median of extreme numbers', () => {
  it('should not overflow', () => {
    expect(median([1e308, 1e308])).toBe(1e308);
    expect(median([-1.5e308, -1e308]) / -1.25e308).toBeCloseTo(1, 12);
    expect(median([Number.MAX_VALUE, Number.MAX_VALUE])).toBe(Number.MAX_VALUE);
  });

  it('should not underflow', () => {
    expect(median([Number.MIN_VALUE, Number.MIN_VALUE])).toBe(Number.MIN_VALUE);
  });

  it('should keep infinite values', () => {
    expect(median([1, Infinity])).toBe(Infinity);
  });
});
