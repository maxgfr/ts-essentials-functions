import { cleanObject } from '../cleanObject';
import { cloneDeep } from '../cloneDeep';
import { objectKeyParser } from '../keyParser';
import { recursiveReplaceKey } from '../recursiveReplaceKey';
import { removeEmptyFieldObject } from '../removeEmpty';

type AnyObject = Record<PropertyKey, any>;

// Each function turns `before` into `after`, and leaves other values alone
const cases: {
  name: string;
  run: (object: AnyObject) => AnyObject;
  before: AnyObject;
  after: AnyObject;
}[] = [
  {
    name: 'objectKeyParser',
    run: (object) => objectKeyParser('name', object, () => '*'),
    before: { name: 'Alice' },
    after: { name: '*' },
  },
  {
    name: 'recursiveReplaceKey',
    run: (object) => recursiveReplaceKey(object, { old: 'new' }, 'old'),
    before: { url: 'old' },
    after: { url: 'new' },
  },
  {
    name: 'removeEmptyFieldObject',
    run: (object) => removeEmptyFieldObject(object),
    before: { a: 1, b: undefined },
    after: { a: 1 },
  },
  {
    name: 'cleanObject',
    run: (object) => cleanObject(object),
    before: { a: 1, b: null },
    after: { a: 1 },
  },
  {
    name: 'cloneDeep',
    run: (object) => cloneDeep(object),
    before: { a: 1 },
    after: { a: 1 },
  },
];

const countObjects = (root: object): number => {
  const seen = new Set<object>();
  const visit = (value: unknown): void => {
    if (typeof value !== 'object' || value === null || seen.has(value)) return;
    seen.add(value);
    Object.values(value).forEach(visit);
  };
  visit(root);
  return seen.size;
};

describe.each(cases)('$name on any object graph', ({ run, before, after }) => {
  it('should lead a circular reference to the new object', () => {
    const child: AnyObject = { ...before };
    const root: AnyObject = { ...before, child, list: [child] };
    root.self = root;
    child.parent = root;

    const result = run(root);

    expect(result.self).toBe(result);
    expect(result.child.parent).toBe(result);
    expect(result.list[0]).toBe(result.child);
    expect(result).not.toBe(root);
    const { parent, ...rest } = result.child;
    expect(parent).toBe(result);
    expect(rest).toStrictEqual(after);
  });

  it('should build a shared object once', () => {
    let graph: AnyObject = { ...before };
    for (let level = 0; level < 12; level++) {
      graph = { a: graph, b: graph };
    }

    const result = run(graph);

    expect(countObjects(result)).toBe(13);
    let leaf = result;
    for (let level = 0; level < 12; level++) {
      expect(leaf.a).toBe(leaf.b);
      leaf = leaf.b;
    }
    expect(leaf).toStrictEqual(after);
  });

  it('should keep a __proto__ key as a property', () => {
    const source = { nested: JSON.parse('{ "__proto__": { "admin": true } }') };
    const { nested } = run(source);

    expect(nested.admin).toBeUndefined();
    expect(Object.getPrototypeOf(nested)).toBe(Object.prototype);
    expect(JSON.stringify(nested)).toBe('{"__proto__":{"admin":true}}');
  });

  it('should go through symbol keys, except the hidden ones', () => {
    const key = Symbol('key');
    const hidden = Symbol('hidden');
    const source: AnyObject = { [key]: { ...before } };
    Object.defineProperty(source, hidden, { value: 1, enumerable: false });

    const result = run(source);

    expect(result[key]).toStrictEqual(after);
    expect(result[key]).not.toBe(source[key]);
    expect(Object.getOwnPropertySymbols(result)).toEqual([key]);
  });

  it('should keep the prototype of class instances', () => {
    class Point {
      x = 1;
      nested = { ...before };
      get double(): number {
        return this.x * 2;
      }
    }
    const point = new Point();
    // An own property may hide an accessor of the class
    Object.defineProperty(point, 'double', { value: 5, enumerable: true });

    const { p, bare } = run({ p: point, bare: Object.create(null) });

    expect(p).toBeInstanceOf(Point);
    expect(p).not.toBe(point);
    expect(p.nested).toStrictEqual(after);
    expect(p.double).toBe(5);
    expect(Object.getPrototypeOf(bare)).toBeNull();
  });

  it('should keep the content of Map, Set and Date', () => {
    const source = {
      map: new Map([['k', 1]]),
      set: new Set([1]),
      at: new Date(5),
    };
    expect(run(source)).toStrictEqual(source);
  });
});

describe('objects that the caller wants to keep', () => {
  it('should be left as they are, and out of the set given', () => {
    const kept = { name: 'old', url: 'old', b: undefined };
    const visited = new WeakSet<object>([kept]);
    const root: AnyObject = { kept };

    expect(objectKeyParser('name', root, () => '*', visited).kept).toBe(kept);
    expect(recursiveReplaceKey(root, { old: 'new' }, 'old', visited).kept).toBe(
      kept,
    );
    expect(removeEmptyFieldObject(root, visited).kept).toBe(kept);
    expect(visited.has(root)).toBe(false);
  });
});

describe('arguments that are not objects', () => {
  it('should throw rather than return an empty result', () => {
    const none = null as unknown as AnyObject;
    expect(() => objectKeyParser('a', none, String)).toThrow(TypeError);
    expect(() => removeEmptyFieldObject(none)).toThrow(TypeError);
    expect(() => cleanObject(none)).toThrow(TypeError);
  });
});
