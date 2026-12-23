import { range } from '../range';

describe('range', () => {
  describe('happy path', () => {
    it('should generate a range of numbers', () => {
      expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
    });

    it('should generate a range with custom step', () => {
      expect(range(0, 10, 2)).toEqual([0, 2, 4, 6, 8]);
    });

    it('should generate a descending range', () => {
      expect(range(5, 0, -1)).toEqual([5, 4, 3, 2, 1]);
    });

    it('should generate a descending range with default step', () => {
      expect(range(5, 0)).toEqual([5, 4, 3, 2, 1]);
    });

    it('should handle negative ranges', () => {
      expect(range(-3, 3)).toEqual([-3, -2, -1, 0, 1, 2]);
    });
  });

  describe('edge cases', () => {
    it('should return empty array when start equals end', () => {
      expect(range(5, 5)).toEqual([]);
    });

    it('should handle fractional step', () => {
      expect(range(0, 1, 0.5)).toEqual([0, 0.5]);
    });

    it('should handle single element range', () => {
      expect(range(0, 1)).toEqual([0]);
    });
  });

  describe('error handling', () => {
    it('should throw TypeError for NaN start', () => {
      expect(() => range(NaN, 5)).toThrow(TypeError);
      expect(() => range(NaN, 5)).toThrow('start must be a valid number');
    });

    it('should throw TypeError for NaN end', () => {
      expect(() => range(0, NaN)).toThrow(TypeError);
      expect(() => range(0, NaN)).toThrow('end must be a valid number');
    });

    it('should throw RangeError when step is zero', () => {
      expect(() => range(0, 5, 0)).toThrow(RangeError);
      expect(() => range(0, 5, 0)).toThrow('step must not be zero');
    });

    it('should throw RangeError when step sign mismatches direction', () => {
      expect(() => range(0, 5, -1)).toThrow(RangeError);
      expect(() => range(5, 0, 1)).toThrow(RangeError);
    });
  });
});

describe('range with fractional steps', () => {
  it('should never include the end', () => {
    expect(range(0, 1, 0.1)).toHaveLength(10);
    expect(range(0, 0.9, 0.3)).toHaveLength(3);
    expect(range(1, 0, -0.1)).toHaveLength(10);
  });

  it('should not accumulate rounding errors', () => {
    const values = range(0, 100, 0.1);
    expect(values).toHaveLength(1000);
    expect(values[999]).toBeCloseTo(99.9, 12);
  });

  it('should stop before the end when the step does not divide the range', () => {
    expect(range(0, 1, 0.4)).toEqual([0, 0.4, 0.8]);
    expect(range(0, 5, 10)).toEqual([0]);
  });
});

describe('range and the precision of numbers', () => {
  it('should keep a last value that is close to the end but before it', () => {
    expect(range(0, 2000000001, 2000000000)).toEqual([0, 2000000000]);
    expect(range(0, -2000000001, -2000000000)).toEqual([0, -2000000000]);
    const max = Number.MAX_SAFE_INTEGER;
    expect(range(0, max, max - 1)).toEqual([0, max - 1]);
    expect(range(0, 1000000.0001, 1000000)).toEqual([0, 1000000]);
  });

  it('should count decimals as they are written', () => {
    expect(range(-0.9, 0, 0.3)).toHaveLength(3);
    expect(range(1000000001.45, 999999990.65, -0.3)).toHaveLength(36);
    expect(range(0, 0.1 + 0.2, 0.1)).toHaveLength(3);
  });

  it('should handle a distance above the largest number', () => {
    const values = range(-1.5e308, 1.5e308, 1e308);
    expect(values).toHaveLength(3);
    expect(values[0]).toBe(-1.5e308);
    expect(values[2] / 5e307).toBeCloseTo(1, 12);
  });

  it('should always contain the start', () => {
    expect(range(0, 1e-320, 1e300)).toEqual([0]);
    expect(range(1, 1 + Number.EPSILON, 0.5)).toEqual([1]);
    expect(range(0, 5, Infinity)).toEqual([0]);
  });

  it('should refuse a range without end', () => {
    expect(() => range(0, Infinity)).toThrow(RangeError);
  });
});
