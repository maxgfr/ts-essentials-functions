import { isTraversable } from './_isTraversable';
import { emptyCopy } from './_ownProperties';

/**
 * Builds a new version of an object and of every object it leads to.
 *
 * Each object is built once: a circular or shared reference leads to the new
 * object, never back to the source, and a graph where many paths lead to the
 * same object takes no longer than its number of objects.
 *
 * @param root - The object to start from
 * @param fill - Fills the copy of one object, calling `walk` on nested values
 * @param kept - Objects to leave as they are
 */
export const rebuild = <T extends object>(
  root: T,
  fill: (
    source: Record<PropertyKey, any>,
    copy: Record<PropertyKey, any>,
    walk: (value: unknown) => unknown,
  ) => void,
  kept: WeakSet<object> = new WeakSet(),
): T => {
  if (Object(root) !== root) {
    throw new TypeError('Argument must be an object');
  }

  const copies = new WeakMap<object, object>();

  const walk = (value: unknown): unknown => {
    if (!isTraversable(value) || kept.has(value)) {
      return value;
    }

    let copy = copies.get(value);
    if (!copy) {
      copy = emptyCopy(value);
      copies.set(value, copy);
      fill(value, copy, walk);
    }
    return copy;
  };

  return walk(root) as T;
};
