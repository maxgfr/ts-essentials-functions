import { sortBy } from '../sortBy';

describe('sortBy', () => {
  const users = [
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 25 },
    { name: 'Carol', age: 30 },
  ];

  it('should sort by a number', () => {
    expect(sortBy([10, 9, 1], (n) => n)).toEqual([1, 9, 10]);
  });

  it('should keep the order of equal keys, in both directions', () => {
    const names = (direction: 'asc' | 'desc') =>
      sortBy(users, (u) => u.age, direction).map((u) => u.name);
    expect(names('asc')).toEqual(['Bob', 'Alice', 'Carol']);
    expect(names('desc')).toEqual(['Alice', 'Carol', 'Bob']);
  });

  it('should sort by a string or a date', () => {
    expect(sortBy(['b', 'c', 'a'], (s) => s)).toEqual(['a', 'b', 'c']);
    const dates = [new Date(2), new Date(1)];
    expect(sortBy(dates, (d) => d)).toEqual([new Date(1), new Date(2)]);
  });

  it('should put missing keys last, in both directions', () => {
    const invalid = new Date(NaN);
    const values = [undefined, 2, NaN, 1, null, invalid];
    const sorted = sortBy(values, (v) => v);
    expect(sorted.slice(0, 5)).toEqual([1, 2, undefined, NaN, null]);
    expect(sorted[5]).toBe(invalid);
    expect(sortBy(values, (v) => v, 'desc').slice(0, 2)).toEqual([2, 1]);
  });

  it('should not mutate the input', () => {
    const input = [3, 1, 2];
    expect(sortBy(input, (n) => n)).not.toBe(input);
    expect(input).toEqual([3, 1, 2]);
  });

  it('should throw TypeError for invalid arguments', () => {
    expect(() => sortBy<number>('x' as never, (n) => n)).toThrow(TypeError);
    expect(() => sortBy<number>([], 'x' as never)).toThrow(TypeError);
  });
});
