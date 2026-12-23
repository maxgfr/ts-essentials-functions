import { randomInt } from '../randomInt';

describe('randomInt', () => {
  describe('happy path', () => {
    it('should return an integer within the range', () => {
      for (let i = 0; i < 100; i++) {
        const result = randomInt(1, 10);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(10);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    it('should return min when min equals max', () => {
      expect(randomInt(5, 5)).toBe(5);
    });

    it('should handle negative ranges', () => {
      for (let i = 0; i < 50; i++) {
        const result = randomInt(-10, -5);
        expect(result).toBeGreaterThanOrEqual(-10);
        expect(result).toBeLessThanOrEqual(-5);
      }
    });

    it('should handle zero in range', () => {
      for (let i = 0; i < 50; i++) {
        const result = randomInt(-1, 1);
        expect(result).toBeGreaterThanOrEqual(-1);
        expect(result).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('error handling', () => {
    it('should throw TypeError for non-integer min', () => {
      expect(() => randomInt(1.5, 10)).toThrow(TypeError);
      expect(() => randomInt(1.5, 10)).toThrow(
        'Both arguments must be integers',
      );
    });

    it('should throw TypeError for non-integer max', () => {
      expect(() => randomInt(1, 10.5)).toThrow(TypeError);
    });

    it('should throw RangeError when min is greater than max', () => {
      expect(() => randomInt(10, 1)).toThrow(RangeError);
      expect(() => randomInt(10, 1)).toThrow(
        'min must be less than or equal to max',
      );
    });
  });
});

describe('randomInt over its whole range', () => {
  const draw = (random: number, min: number, max: number): number => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(random);
    try {
      return randomInt(min, max);
    } finally {
      spy.mockRestore();
    }
  };

  it('should reach both bounds', () => {
    expect(draw(0, 1, 6)).toBe(1);
    expect(draw(1 - 2 ** -53, 1, 6)).toBe(6);
    expect(draw(0, -6, -1)).toBe(-6);
    expect(draw(1 - 2 ** -53, -6, -1)).toBe(-1);
  });

  it('should stay finite when the distance exceeds the largest number', () => {
    expect(draw(0, -1.5e308, 1.5e308)).toBe(-1.5e308);
    expect(draw(0.5, -1.5e308, 1.5e308)).toBe(0);
    expect(draw(0.75, -1.5e308, 1.5e308)).toBe(7.5e307);
  });
});
