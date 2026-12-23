import { average } from '../average';

describe('average', () => {
  describe('happy path', () => {
    it('should calculate average', () => {
      expect(average([1, 2, 3, 4])).toBe(2.5);
    });

    it('should handle single element', () => {
      expect(average([10])).toBe(10);
    });

    it('should handle negative numbers', () => {
      expect(average([-2, 2])).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should handle identical values', () => {
      expect(average([5, 5, 5])).toBe(5);
    });
  });

  describe('error handling', () => {
    it('should throw TypeError when argument is not an array', () => {
      expect(() => average('not' as unknown as number[])).toThrow(TypeError);
      expect(() => average('not' as unknown as number[])).toThrow(
        'Argument must be an array',
      );
    });

    it('should throw RangeError for empty array', () => {
      expect(() => average([])).toThrow(RangeError);
      expect(() => average([])).toThrow('Array must not be empty');
    });

    it('should throw TypeError when array contains non-numbers', () => {
      expect(() => average([1, 'a'] as unknown as number[])).toThrow(TypeError);
    });
  });
});

describe('average of extreme numbers', () => {
  it('should not overflow', () => {
    const max = Number.MAX_VALUE;
    expect(average([1e308, 1e308])).toBe(1e308);
    expect(average([max, max, max])).toBe(max);
    expect(average([-max, -max, -max, -max, -max]) / -max).toBeCloseTo(1, 12);
    expect(average([1e308, 1e308, -1e308, -1e308])).toBe(0);
  });

  it('should keep infinite values', () => {
    expect(average([1, Infinity])).toBe(Infinity);
    expect(average([Infinity, -Infinity])).toBeNaN();
  });
});
