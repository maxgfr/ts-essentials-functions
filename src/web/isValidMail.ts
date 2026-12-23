import { ipv4 } from './_ipAddress';

/**
 * Validates if a string is a valid email address.
 *
 * @param email - The string to validate
 * @returns True if the string is a valid email format
 *
 * @example
 * ```typescript
 * isValidMail('user@example.com'); // true
 * isValidMail('invalid'); // false
 * ```
 */
export const isValidMail = (email: string): boolean => {
  const localPart = /(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))/
    .source;
  const domain = /(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,})/.source;
  const regex = new RegExp(`^${localPart}@(\\[${ipv4}\\]|${domain})$`);
  return regex.test(email);
};
