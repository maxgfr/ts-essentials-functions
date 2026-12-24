import { execFileSync } from 'child_process';
import { resolve } from 'path';
import { timeZoneTransformer } from '../timeZoneTransformer';

describe('timeZoneTransformer', () => {
  describe('happy path', () => {
    it('should return an object with toUtc and fromUtc properties', () => {
      const result = timeZoneTransformer('2025-06-15T12:00:00');

      expect(result).toHaveProperty('toUtc');
      expect(result).toHaveProperty('fromUtc');
      expect(result.toUtc).toBeInstanceOf(Date);
      expect(result.fromUtc).toBeInstanceOf(Date);
    });

    it('should create a valid UTC date from the input string', () => {
      const result = timeZoneTransformer('2025-06-15T12:00:00');

      expect(result.toUtc.getUTCFullYear()).toBe(2025);
      expect(result.toUtc.getUTCMonth()).toBe(5);
      expect(result.toUtc.getUTCDate()).toBe(15);
      expect(result.toUtc.getUTCHours()).toBe(12);
      expect(result.toUtc.getUTCMinutes()).toBe(0);
      expect(result.toUtc.getUTCSeconds()).toBe(0);
    });

    it('should use Europe/Paris as the default timezone', () => {
      const byDefault = timeZoneTransformer('2025-06-15T12:00:00');

      expect(byDefault).toEqual(
        timeZoneTransformer('2025-06-15T12:00:00', 'Europe/Paris'),
      );
      expect(byDefault.fromUtc.toISOString()).toBe('2025-06-15T14:00:00.000Z');
    });

    it('should accept different timezone identifiers', () => {
      const result = timeZoneTransformer(
        '2025-06-15T12:00:00',
        'America/New_York',
      );

      expect(result.toUtc.toISOString()).toBe('2025-06-15T12:00:00.000Z');
      expect(result.fromUtc.toISOString()).toBe('2025-06-15T08:00:00.000Z');
    });
  });

  describe('toUtc conversion', () => {
    it('should convert a date string to UTC treating values as local date components', () => {
      const result = timeZoneTransformer('2025-01-15T10:30:00');

      expect(result.toUtc.getUTCHours()).toBe(10);
      expect(result.toUtc.getUTCMinutes()).toBe(30);
    });

    it('should handle midnight correctly in toUtc', () => {
      const result = timeZoneTransformer('2025-06-15T00:00:00');

      expect(result.toUtc.getUTCHours()).toBe(0);
      expect(result.toUtc.getUTCMinutes()).toBe(0);
      expect(result.toUtc.getUTCSeconds()).toBe(0);
    });
  });

  describe('fromUtc conversion', () => {
    it('should return a valid Date for fromUtc', () => {
      const result = timeZoneTransformer(
        '2025-06-15T12:00:00',
        'America/New_York',
      );

      expect(result.fromUtc).toBeInstanceOf(Date);
      expect(isNaN(result.fromUtc.getTime())).toBe(false);
    });
  });

  describe('different timezones', () => {
    it('should work with Asia/Tokyo timezone', () => {
      const result = timeZoneTransformer('2025-06-15T18:00:00', 'Asia/Tokyo');

      expect(result.fromUtc.toISOString()).toBe('2025-06-16T03:00:00.000Z');
    });

    it('should work with UTC timezone', () => {
      const result = timeZoneTransformer('2025-06-15T12:00:00', 'UTC');

      expect(result.fromUtc.toISOString()).toBe('2025-06-15T12:00:00.000Z');
    });

    it('should work with Australia/Sydney timezone', () => {
      const result = timeZoneTransformer(
        '2025-06-15T12:00:00',
        'Australia/Sydney',
      );

      expect(result.fromUtc.toISOString()).toBe('2025-06-15T22:00:00.000Z');
    });
  });

  describe('edge cases', () => {
    it('should handle date-only strings', () => {
      const result = timeZoneTransformer('2025-06-15');

      expect(result.toUtc.toISOString()).toBe('2025-06-15T00:00:00.000Z');
    });

    it('should handle year boundary dates', () => {
      const result = timeZoneTransformer('2025-01-01T00:00:00');

      expect(result.toUtc.getUTCFullYear()).toBe(2025);
      expect(result.toUtc.getUTCMonth()).toBe(0);
      expect(result.toUtc.getUTCDate()).toBe(1);
    });

    it('should handle end-of-year dates', () => {
      const result = timeZoneTransformer('2025-12-31T23:59:59');

      expect(result.toUtc.getUTCFullYear()).toBe(2025);
      expect(result.toUtc.getUTCMonth()).toBe(11);
      expect(result.toUtc.getUTCDate()).toBe(31);
    });
  });
});

describe('timeZoneTransformer on any system', () => {
  // [date string, timezone, toUtc, fromUtc]
  const cases: [string, string, string, string][] = [
    // Z, an offset or a name fix the instant
    ['2025-06-15T12:00:00.123Z', 'UTC', '06-15T12:00:00.123', ''],
    ['2025-06-15T12:00:00+02:00', 'UTC', '06-15T10:00:00.000', ''],
    ['2025-06-15T12:00-0400', 'UTC', '06-15T16:00:00.000', ''],
    ['Sun, 15 Jun 2025 12:00:00 GMT', 'UTC', '06-15T12:00:00.000', ''],
    ['6/15/2025, 12:00:00 PM EST', 'UTC', '06-15T17:00:00.000', ''],
    ['2025-06-15', 'UTC', '06-15T00:00:00.000', ''],
    // Otherwise the string is in UTC
    ['2025-06-15T12:00:00.123', 'UTC', '06-15T12:00:00.123', ''],
    ['2025-06-15 12:00', 'UTC', '06-15T12:00:00.000', ''],
    ['6/15/2025, 1:02:03 PM', 'UTC', '06-15T13:02:03.000', ''],
    // Hours that New York and Auckland skip
    ['3/9/2025, 2:30:00 AM', 'UTC', '03-09T02:30:00.000', ''],
    ['September 28, 2025 02:30', 'UTC', '09-28T02:30:00.000', ''],
    // An hour that Paris skips in March, and one that it has twice in October
    ['2025-03-30T02:30:00', 'UTC', '03-30T02:30:00.000', ''],
    [
      '2025-03-30T01:30:00Z',
      'Europe/Paris',
      '03-30T01:30:00.000',
      '03-30T03:30:00.000',
    ],
    [
      '2025-10-26T01:30:00Z',
      'Europe/Paris',
      '10-26T01:30:00.000',
      '10-26T02:30:00.000',
    ],
    [
      '2025-06-15T04:00:00.123Z',
      'America/New_York',
      '06-15T04:00:00.123',
      '06-15T00:00:00.123',
    ],
    [
      '2025-06-15T12:00:00Z',
      'Asia/Kolkata',
      '06-15T12:00:00.000',
      '06-15T17:30:00.000',
    ],
  ];

  it.each(['UTC', 'Europe/Paris', 'America/New_York', 'Pacific/Auckland'])(
    'should give the same results when the system is in %s',
    (systemTimeZone) => {
      const script = `
        const { timeZoneTransformer } = require(process.argv[1]);
        const results = JSON.parse(process.argv[2]).map(([text, timeZone]) =>
          timeZoneTransformer(text, timeZone));
        console.log(JSON.stringify(results));`;
      const output = execFileSync(
        process.execPath,
        [
          '-r',
          '@swc-node/register',
          '-e',
          script,
          resolve(__dirname, '../timeZoneTransformer.ts'),
          JSON.stringify(cases),
        ],
        { env: { ...process.env, TZ: systemTimeZone }, encoding: 'utf8' },
      );

      expect(JSON.parse(output)).toEqual(
        cases.map(([, , toUtc, fromUtc]) => ({
          toUtc: `2025-${toUtc}Z`,
          fromUtc: `2025-${fromUtc || toUtc}Z`,
        })),
      );
    },
    30_000,
  );

  it('should return invalid dates for a string that is not a date', () => {
    const { toUtc, fromUtc } = timeZoneTransformer('not a date');
    expect(toUtc.getTime()).toBeNaN();
    expect(fromUtc.getTime()).toBeNaN();
  });

  it('should refuse an unknown timezone', () => {
    expect(() => timeZoneTransformer('2025-06-15', 'Mars/Base')).toThrow(
      RangeError,
    );
  });

  it('should not read the year 50 as 1950', () => {
    const { fromUtc } = timeZoneTransformer('0050-06-15T12:00:00Z', 'UTC');
    expect(fromUtc.toISOString()).toBe('0050-06-15T12:00:00.000Z');
  });
});
