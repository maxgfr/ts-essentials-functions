/**
 * Generates a random UUID v4 string.
 *
 * @returns A UUID v4 string in format xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 *
 * @example
 * ```typescript
 * const id = uuidv4();
 * // e.g. "550e8400-e29b-41d4-a716-446655440000"
 * ```
 *
 * @remarks
 * Uses crypto.getRandomValues(), a cryptographically secure source present in
 * browsers and in Node.js 20 and later. Unlike crypto.randomUUID(), browsers
 * also offer it on pages served over plain HTTP. A runtime without it (React
 * Native with no polyfill, for example) falls back to Math.random(), whose
 * values can be predicted: do not use the result as a secret there.
 */
export function uuidv4(): string {
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.random() * 256;
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 9562 variant

  let uuid = '';
  for (let i = 0; i < bytes.length; i++) {
    if (i === 4 || i === 6 || i === 8 || i === 10) {
      uuid += '-';
    }
    uuid += bytes[i].toString(16).padStart(2, '0');
  }
  return uuid;
}
