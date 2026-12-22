import { endOfMonth } from '../endOfMonth';

describe('endOfMonth', () => {
  it.each([
    [new Date(2025, 0, 31, 14, 30), new Date(2025, 0, 31, 23, 59, 59, 999)],
    [new Date(2024, 1, 10), new Date(2024, 1, 29, 23, 59, 59, 999)],
    [new Date(2025, 11, 1), new Date(2025, 11, 31, 23, 59, 59, 999)],
  ])('should handle %p', (date, expected) => {
    expect(endOfMonth(date)).toEqual(expected);
  });

  it('should not mutate the input', () => {
    const date = new Date(2025, 0, 15);
    endOfMonth(date);
    expect(date).toEqual(new Date(2025, 0, 15));
  });

  it('should throw TypeError for an invalid date', () => {
    expect(() => endOfMonth(new Date(NaN))).toThrow(TypeError);
  });
});
