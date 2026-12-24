import { setOwn } from '../objects/_ownProperties';

const decode = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/**
 * Parses URL query string parameters into an object.
 *
 * @param url - The URL or query string to parse
 * @returns An object with key-value pairs from the query string
 *
 * @example
 * ```typescript
 * parseQueryString('https://example.com?name=Alice&age=30');
 * // { name: 'Alice', age: '30' }
 *
 * parseQueryString('?foo=bar&baz=qux');
 * // { foo: 'bar', baz: 'qux' }
 *
 * parseQueryString('foo=bar&baz=qux'); // As buildQueryString returns it
 * // { foo: 'bar', baz: 'qux' }
 * ```
 *
 * @remarks
 * - Text without `?` is a query string when a `=` comes before any `/` or `:`,
 *   and a URL without parameters otherwise
 * - The hash is not read: for a route such as '#/list?page=2', pass what follows the '#'
 * - Text with a malformed escape sequence, such as '50%', is returned as it is
 */
export function parseQueryString(url: string): Record<string, string> {
  const result: Record<string, string> = {};
  // A `?` or a `=` after the hash belongs to the fragment
  const [text] = url.split('#', 1);
  const queryStart = text.indexOf('?');

  if (queryStart === -1 && !/^[^/:=]*=/.test(text)) {
    return result;
  }

  // Without `?`, this is the whole text
  const queryString = text.slice(queryStart + 1);

  if (!queryString) {
    return result;
  }

  const pairs = queryString.split('&');

  for (const pair of pairs) {
    const [rawKey, ...rawValues] = pair.split('=');
    const key = decode(rawKey);
    const value = decode(rawValues.join('='));
    if (key) {
      setOwn(result, key, value);
    }
  }

  return result;
}
