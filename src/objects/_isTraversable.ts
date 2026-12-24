/**
 * A plain object that names itself with a key of its own. The one of a namespace
 * such as Math is not enumerable.
 */
const isTagged = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value)) &&
  Object.prototype.propertyIsEnumerable.call(value, Symbol.toStringTag);

/**
 * Tells whether a value can be walked key by key and rebuilt from its keys:
 * arrays, plain objects and class instances.
 *
 * Built-in objects such as Date, RegExp, Map, Set or Blob keep their content
 * outside of their own keys, so rebuilding them from their keys would lose it.
 */
export const isTraversable = (value: unknown): value is Record<string, any> =>
  Array.isArray(value) ||
  Object.prototype.toString.call(value) === '[object Object]' ||
  isTagged(value);
