import { ipv4, isIpv6 } from './_ipAddress';

/**
 * Validates if a string is a valid URL.
 *
 * @param str - The string to validate
 * @returns True if the string is a valid URL
 *
 * @example
 * ```typescript
 * isValidUrl('https://example.com'); // true
 * isValidUrl('not a url'); // false
 * isValidUrl('192.168.1.1:8080/path'); // true
 * isValidUrl('http://[::1]:8080'); // true
 * ```
 *
 * @remarks
 * - The scheme, http or https, is optional except before `localhost` and an
 *   IPv6 address
 * - A port goes from 0 to 65535, and each part of an IPv4 address from 0 to 255
 */
export function isValidUrl(str: string): boolean {
  // What RFC 3986 allows in a path, plus the brackets seen in many queries
  const path = "[-a-z\\d%_.~+!$&'()*,;=:@]*";
  const query = "[-a-z\\d%_.~+!$&'()*,;=:@/?\\[\\]]*";
  const pattern = new RegExp(
    '^((https?:\\/\\/)?' +
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])?)\\.)+[a-z]{2,}|' +
      `(${ipv4}))|https?:\\/\\/(localhost|\\[(?<ipv6>[^\\]]*)\\]))` +
      `(\\:(?<port>\\d+))?(\\/${path})*(\\?${query})?(\\#${query})?$`,
    'i',
  );
  const match = pattern.exec(str);
  if (!match) {
    return false;
  }

  const { ipv6, port } = match.groups!;
  return (
    (ipv6 === undefined || isIpv6(ipv6)) &&
    (port === undefined || Number(port) <= 65535)
  );
}
