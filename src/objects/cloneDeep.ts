import { isTraversable } from './_isTraversable';
import { copyOwn, emptyCopy, withPrototypeOf } from './_ownProperties';

// Every kind of typed array inherits this method. The one of a Node.js Buffer
// would share the memory of the source.
const typedArraySlice: (this: unknown) => object = Object.getPrototypeOf(
  Uint8Array.prototype,
).slice;

/**
 * Creates a deep clone of a value, handling circular references.
 *
 * @template T - The value type
 * @param obj - The value to clone
 * @param visited - Internal WeakMap for circular reference tracking
 * @returns A deep clone of the input
 *
 * @example
 * ```typescript
 * const original = { a: 1, nested: { b: 2 } };
 * const clone = cloneDeep(original);
 * clone.nested.b = 99;
 * original.nested.b; // Still 2
 * ```
 *
 * @remarks
 * - Handles circular and shared references safely
 * - Clones Date, RegExp, Map, Set, typed arrays, Arrays, plain objects and
 *   class instances, and keeps their prototype
 * - Private fields of a class instance cannot be read, so they are not cloned
 * - Primitives and other built-in objects, such as Error, Promise or URL, are
 *   returned as-is
 */
export function cloneDeep<T>(obj: T, visited = new WeakMap()): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (visited.has(obj as object)) {
    return visited.get(obj as object);
  }

  // As a boolean, since TypeScript would exclude every object from what follows
  if (isTraversable(obj) as boolean) {
    const clone = emptyCopy(obj);
    visited.set(obj, clone);
    copyOwn(obj, clone, (value) => cloneDeep(value, visited));
    return clone as T;
  }

  const remember = <C extends object>(clone: C): C => {
    visited.set(obj as object, withPrototypeOf(obj as object, clone));
    return clone;
  };
  // A class that extends a built-in one may add fields
  const copyFields = (clone: object): T => {
    copyOwn(obj as object, clone, (value) => cloneDeep(value, visited));
    return clone as T;
  };

  if (obj instanceof Date) {
    return copyFields(remember(new Date(obj.getTime())));
  }

  if (obj instanceof RegExp) {
    return copyFields(remember(new RegExp(obj.source, obj.flags)));
  }

  if (obj instanceof Map) {
    const mapClone = remember(new Map());
    for (const [key, value] of obj) {
      Map.prototype.set.call(
        mapClone,
        cloneDeep(key, visited),
        cloneDeep(value, visited),
      );
    }
    return copyFields(mapClone);
  }

  if (obj instanceof Set) {
    const setClone = remember(new Set());
    for (const value of obj) {
      Set.prototype.add.call(setClone, cloneDeep(value, visited));
    }
    return copyFields(setClone);
  }

  if (ArrayBuffer.isView(obj) && !(obj instanceof DataView)) {
    return remember(typedArraySlice.call(obj)) as T;
  }

  return obj;
}
