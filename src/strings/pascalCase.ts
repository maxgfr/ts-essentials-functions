import { splitWords } from './_splitWords';

/**
 * Converts a string to PascalCase.
 *
 * @param str - The string to convert
 * @returns The PascalCase string
 *
 * @example
 * ```typescript
 * pascalCase('hello world'); // 'HelloWorld'
 * pascalCase('foo-bar'); // 'FooBar'
 * pascalCase('FOO_BAR'); // 'FooBar'
 * pascalCase('camelCase'); // 'CamelCase'
 * ```
 *
 * @throws {TypeError} When argument is not a string
 */
export function pascalCase(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Argument must be a string');
  }

  return splitWords(str)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}
