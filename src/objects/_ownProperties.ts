type AnyObject = Record<PropertyKey, any>;

/**
 * Own enumerable keys, symbols included.
 */
export const ownKeys = (object: object): PropertyKey[] => {
  const keys: PropertyKey[] = Object.keys(object);
  for (const symbol of Object.getOwnPropertySymbols(object)) {
    if (Object.prototype.propertyIsEnumerable.call(object, symbol)) {
      keys.push(symbol);
    }
  }
  return keys;
};

/**
 * Sets an own property of a copy, whatever its name.
 *
 * Assigning `__proto__` would change the prototype of the target instead, and
 * assigning a name inherited from a class may call a setter or throw.
 */
export const setOwn = (
  target: object,
  key: PropertyKey,
  value: unknown,
): void => {
  if (key in target && !Object.prototype.hasOwnProperty.call(target, key)) {
    Object.defineProperty(target, key, {
      value,
      configurable: true,
      enumerable: true,
      writable: true,
    });
  } else {
    (target as AnyObject)[key] = value;
  }
};

/**
 * Copies the own properties of an object to another one, through a function.
 */
export const copyOwn = (
  source: object,
  copy: object,
  convert: (value: any, key: PropertyKey) => unknown = (value) => value,
): void => {
  for (const key of ownKeys(source)) {
    setOwn(copy, key, convert((source as AnyObject)[key], key));
  }
  // An array may end with holes, which have no key
  if (Array.isArray(source)) {
    (copy as unknown[]).length = source.length;
  }
};

/**
 * Gives a copy the prototype of its source.
 */
export const withPrototypeOf = <T extends object>(
  source: object,
  copy: T,
): T => {
  const prototype = Object.getPrototypeOf(source);
  return Object.getPrototypeOf(copy) === prototype
    ? copy
    : Object.setPrototypeOf(copy, prototype);
};

/**
 * Creates an empty array or object with the prototype of its source.
 */
export const emptyCopy = (source: object): AnyObject =>
  Array.isArray(source)
    ? withPrototypeOf(source, [])
    : Object.create(Object.getPrototypeOf(source));
