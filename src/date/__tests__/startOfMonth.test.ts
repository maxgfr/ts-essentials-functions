import { startOfMonth } from '../startOfMonth';

describe('startOfMonth', () => {
  it.each([
    [new Date(2025, 0, 31, 14, 30), new Date(2025, 0, 1)],
    [new Date(2024, 1, 10), new Date(2024, 1, 1)],
    [new Date(2025, 11, 1), new Date(2025, 11, 1)],
  ])('should handle %p', (date, expected) => {
    expect(startOfMonth(date)).toEqual(expected);
  });

  it('should not mutate the input', () => {
    const date = new Date(2025, 0, 15);
    startOfMonth(date);
    expect(date).toEqual(new Date(2025, 0, 15));
  });

  it('should throw TypeError for an invalid date', () => {
    expect(() => startOfMonth(new Date(NaN))).toThrow(TypeError);
  });
});
