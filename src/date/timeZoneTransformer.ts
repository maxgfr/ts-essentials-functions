import { asUtc } from './_asUtc';

// A time followed by Z, by an offset or by the name of a time zone, or a date
// alone in the ISO format, which JavaScript reads as UTC
const FIXED_INSTANT =
  /\d:\d{2}(:\d{2}([.,]\d+)?)?\s*([ap]m\s*)?(z|gmt|utc?|[ecmp][sd]t|[+-]\d)|^\d{4}(-\d{2}){0,2}$/i;

const parseAsUtc = (stringDate: string): Date => {
  const text = stringDate.trim();
  const date = new Date(text);
  if (isNaN(date.getTime()) || FIXED_INSTANT.test(text)) {
    return date;
  }

  // The second one is for the formats other than ISO
  for (const utcText of [`${text}Z`, `${text} UTC`]) {
    const utcDate = new Date(utcText);
    if (!isNaN(utcDate.getTime())) {
      return utcDate;
    }
  }

  // `date` was read in the time zone of the system
  return asUtc(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
};

const clockIn = (date: Date, timeZone: string): Date => {
  if (isNaN(date.getTime())) {
    return new Date(NaN);
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);

  return asUtc(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
    date.getUTCMilliseconds(),
  );
};

/**
 * Transforms a date string between UTC and a target timezone.
 *
 * @param stringDate - The date string to transform
 * @param timeZone - The IANA timezone identifier (default: 'Europe/Paris')
 * @returns An object with toUtc and fromUtc Date representations
 *
 * @example
 * ```typescript
 * const result = timeZoneTransformer('2025-06-15T12:00:00', 'America/New_York');
 * result.toUtc.toISOString(); // '2025-06-15T12:00:00.000Z', the UTC representation
 * result.fromUtc.toISOString(); // '2025-06-15T08:00:00.000Z', adjusted for the timezone
 * ```
 *
 * @remarks
 * - A string without Z nor offset is read as UTC
 * - Read both results with toISOString or the getUTC* methods: the UTC fields of
 *   fromUtc are what a clock shows in the timezone at that instant
 * - The results do not depend on the timezone of the system
 */
export const timeZoneTransformer = (
  stringDate: string,
  timeZone = 'Europe/Paris',
): { toUtc: Date; fromUtc: Date } => {
  const toUtc = parseAsUtc(stringDate);
  return { toUtc, fromUtc: clockIn(toUtc, timeZone) };
};
