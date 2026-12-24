import { cloneDeep } from '../cloneDeep';

describe('cloneDeep', () => {
  describe('primitives', () => {
    it('should return numbers as-is', () => {
      expect(cloneDeep(42)).toBe(42);
      expect(cloneDeep(0)).toBe(0);
      expect(cloneDeep(-1)).toBe(-1);
      expect(cloneDeep(NaN)).toBeNaN();
      expect(cloneDeep(Infinity)).toBe(Infinity);
    });

    it('should return strings as-is', () => {
      expect(cloneDeep('hello')).toBe('hello');
      expect(cloneDeep('')).toBe('');
    });

    it('should return booleans as-is', () => {
      expect(cloneDeep(true)).toBe(true);
      expect(cloneDeep(false)).toBe(false);
    });

    it('should return null as-is', () => {
      expect(cloneDeep(null)).toBeNull();
    });

    it('should return undefined as-is', () => {
      expect(cloneDeep(undefined)).toBeUndefined();
    });
  });

  describe('plain objects', () => {
    it('should clone a simple object', () => {
      const original = { a: 1, b: 'hello', c: true };
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone).not.toBe(original);
    });

    it('should deep clone nested objects', () => {
      const original = { a: 1, nested: { b: 2, deep: { c: 3 } } };
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone.nested).not.toBe(original.nested);
      expect(clone.nested.deep).not.toBe(original.nested.deep);
    });

    it('should clone an empty object', () => {
      const clone = cloneDeep({});
      expect(clone).toEqual({});
    });

    it('should handle objects with null and undefined values', () => {
      const original = { a: null, b: undefined, c: 1 };
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone.a).toBeNull();
      expect(clone.b).toBeUndefined();
    });
  });

  describe('arrays', () => {
    it('should clone a simple array', () => {
      const original = [1, 2, 3];
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone).not.toBe(original);
    });

    it('should deep clone nested arrays', () => {
      const original = [
        [1, 2],
        [3, [4, 5]],
      ];
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone[0]).not.toBe(original[0]);
      expect(clone[1]).not.toBe(original[1]);
    });

    it('should clone arrays of objects', () => {
      const original = [{ a: 1 }, { b: 2 }];
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone[0]).not.toBe(original[0]);
    });

    it('should clone empty arrays', () => {
      const clone = cloneDeep([]);
      expect(clone).toEqual([]);
    });
  });

  describe('Date', () => {
    it('should clone Date objects', () => {
      const original = new Date('2024-01-01');
      const clone = cloneDeep(original);
      expect(clone).toEqual(original);
      expect(clone).not.toBe(original);
      expect(clone.getTime()).toBe(original.getTime());
    });

    it('should produce an independent Date clone', () => {
      const original = new Date('2024-06-15');
      const clone = cloneDeep(original);
      clone.setFullYear(2000);
      expect(original.getFullYear()).toBe(2024);
    });
  });

  describe('RegExp', () => {
    it('should clone RegExp objects', () => {
      const original = /test/gi;
      const clone = cloneDeep(original);
      expect(clone.source).toBe(original.source);
      expect(clone.flags).toBe(original.flags);
      expect(clone).not.toBe(original);
    });

    it('should clone RegExp with no flags', () => {
      const original = /pattern/;
      const clone = cloneDeep(original);
      expect(clone.source).toBe('pattern');
      expect(clone.flags).toBe('');
    });
  });

  describe('Map', () => {
    it('should clone Map objects', () => {
      const original = new Map([
        ['a', 1],
        ['b', 2],
      ]);
      const clone = cloneDeep(original);
      expect(clone).not.toBe(original);
      expect(clone.get('a')).toBe(1);
      expect(clone.get('b')).toBe(2);
      expect(clone.size).toBe(2);
    });

    it('should deep clone Map values', () => {
      const nested = { x: 1 };
      const original = new Map([['key', nested]]);
      const clone = cloneDeep(original);
      expect(clone.get('key')).toEqual(nested);
      expect(clone.get('key')).not.toBe(nested);
    });

    it('should deep clone Map keys that are objects', () => {
      const keyObj = { id: 1 };
      const original = new Map([[keyObj, 'value']]);
      const clone = cloneDeep(original);
      expect(clone).not.toBe(original);
      // The cloned map should have a cloned key
      const clonedKeys = Array.from(clone.keys());
      expect(clonedKeys[0]).toEqual(keyObj);
      expect(clonedKeys[0]).not.toBe(keyObj);
    });
  });

  describe('Set', () => {
    it('should clone Set objects', () => {
      const original = new Set([1, 2, 3]);
      const clone = cloneDeep(original);
      expect(clone).not.toBe(original);
      expect(clone.size).toBe(3);
      expect(clone.has(1)).toBe(true);
      expect(clone.has(2)).toBe(true);
      expect(clone.has(3)).toBe(true);
    });

    it('should deep clone Set values that are objects', () => {
      const obj = { a: 1 };
      const original = new Set([obj]);
      const clone = cloneDeep(original);
      const clonedValues = Array.from(clone);
      expect(clonedValues[0]).toEqual(obj);
      expect(clonedValues[0]).not.toBe(obj);
    });
  });

  describe('circular references', () => {
    it('should handle circular references in objects', () => {
      const original: Record<string, unknown> = { a: 1 };
      original.self = original;
      const clone = cloneDeep(original);
      expect(clone.a).toBe(1);
      expect(clone.self).toBe(clone);
      expect(clone).not.toBe(original);
    });

    it('should handle circular references in arrays', () => {
      const original: unknown[] = [1, 2];
      original.push(original);
      const clone = cloneDeep(original);
      expect(clone[0]).toBe(1);
      expect(clone[1]).toBe(2);
      expect(clone[2]).toBe(clone);
      expect(clone).not.toBe(original);
    });

    it('should handle circular references in Maps', () => {
      const original = new Map<string, unknown>();
      original.set('self', original);
      const clone = cloneDeep(original);
      expect(clone.get('self')).toBe(clone);
      expect(clone).not.toBe(original);
    });

    it('should handle circular references in Sets', () => {
      const original = new Set<unknown>();
      original.add(original);
      const clone = cloneDeep(original);
      const values = Array.from(clone);
      expect(values[0]).toBe(clone);
      expect(clone).not.toBe(original);
    });

    it('should handle mutual circular references', () => {
      const a: Record<string, unknown> = { name: 'a' };
      const b: Record<string, unknown> = { name: 'b' };
      a.ref = b;
      b.ref = a;
      const cloneA = cloneDeep(a);
      expect(cloneA.name).toBe('a');
      expect((cloneA.ref as Record<string, unknown>).name).toBe('b');
      expect((cloneA.ref as Record<string, unknown>).ref).toBe(cloneA);
    });
  });

  describe('immutability', () => {
    it('should produce a fully independent clone', () => {
      const original = { a: 1, nested: { b: 2 } };
      const clone = cloneDeep(original);
      clone.a = 99;
      clone.nested.b = 99;
      expect(original.a).toBe(1);
      expect(original.nested.b).toBe(2);
    });

    it('should not affect original when modifying cloned array', () => {
      const original = { items: [1, 2, 3] };
      const clone = cloneDeep(original);
      clone.items.push(4);
      expect(original.items).toEqual([1, 2, 3]);
    });
  });

  describe('type preservation', () => {
    it('should preserve Date type', () => {
      const clone = cloneDeep(new Date());
      expect(clone).toBeInstanceOf(Date);
    });

    it('should preserve RegExp type', () => {
      const clone = cloneDeep(/test/);
      expect(clone).toBeInstanceOf(RegExp);
    });

    it('should preserve Map type', () => {
      const clone = cloneDeep(new Map());
      expect(clone).toBeInstanceOf(Map);
    });

    it('should preserve Set type', () => {
      const clone = cloneDeep(new Set());
      expect(clone).toBeInstanceOf(Set);
    });

    it('should preserve Array type', () => {
      const clone = cloneDeep([1, 2]);
      expect(Array.isArray(clone)).toBe(true);
    });
  });
});

describe('cloneDeep of shared and special objects', () => {
  it('should clone a shared built-in object once', () => {
    const at = new Date(5);
    const pattern = /a/g;
    const clone = cloneDeep({ p: at, q: [at], r: pattern, s: pattern });
    expect(clone.p).not.toBe(at);
    expect(clone.q[0]).toBe(clone.p);
    expect(clone.r).not.toBe(pattern);
    expect(clone.s).toBe(clone.r);
  });

  it('should keep the prototype of classes that extend a built-in one', () => {
    class Stack extends Array<number> {
      top(): number {
        return this[this.length - 1];
      }
    }
    class Registry extends Map<string, number> {
      set(): this {
        throw new Error('read-only');
      }
    }
    class Tags extends Set<string> {
      add(): this {
        throw new Error('read-only');
      }
    }
    class Moment extends Date {}

    const registry = new Registry();
    Map.prototype.set.call(registry, 'a', 1);
    const tags = new Tags();
    Set.prototype.add.call(tags, 'x');
    const clone = cloneDeep({
      stack: Stack.from([1, 2]) as Stack,
      registry,
      tags,
      at: new Moment(5),
    });

    expect(clone.stack).toBeInstanceOf(Stack);
    expect(clone.stack.top()).toBe(2);
    expect(clone.registry).toBeInstanceOf(Registry);
    expect(clone.registry.get('a')).toBe(1);
    expect(clone.tags).toBeInstanceOf(Tags);
    expect(clone.tags.has('x')).toBe(true);
    expect(clone.at).toBeInstanceOf(Moment);
    expect(clone.at.getTime()).toBe(5);
  });

  it('should keep the holes and the length of an array', () => {
    // eslint-disable-next-line no-sparse-arrays
    const clone = cloneDeep([1, , 3, ,]);
    expect(clone).toHaveLength(4);
    expect(1 in clone).toBe(false);
    expect(clone[2]).toBe(3);
  });

  it('should copy the memory of typed arrays', () => {
    const floats = new Float64Array([1.5, 2.5]);
    const buffer = Buffer.from('abc');
    const clone = cloneDeep({ floats, buffer });
    floats[0] = 0;
    buffer[0] = 0;
    expect(clone.floats).toBeInstanceOf(Float64Array);
    expect([...clone.floats]).toEqual([1.5, 2.5]);
    expect(Buffer.isBuffer(clone.buffer)).toBe(true);
    expect(clone.buffer.toString()).toBe('abc');
  });

  it('should return other built-in objects as they are', () => {
    const error = new Error('x');
    const url = new URL('https://example.com');
    const pending = Promise.resolve();
    const clone = cloneDeep({ error, url, pending });
    expect(clone.error).toBe(error);
    expect(clone.url).toBe(url);
    expect(clone.pending).toBe(pending);
  });

  it('should clone a plain object that has its own toStringTag', () => {
    const row = { [Symbol.toStringTag]: 'Row', name: 'Ada', tags: ['a'] };
    const clone = cloneDeep(row);
    clone.name = 'Bob';
    clone.tags.push('b');
    expect(row).toEqual({
      [Symbol.toStringTag]: 'Row',
      name: 'Ada',
      tags: ['a'],
    });
    expect(clone[Symbol.toStringTag]).toBe('Row');
    // The namespaces of the language have a tag of their own too
    expect(cloneDeep({ math: Math }).math).toBe(Math);
  });

  it('should clone the fields that a class adds to a built-in one', () => {
    class Prices extends Map<string, number> {
      currency = { code: 'EUR' };
    }
    class Tags extends Set<string> {
      label = 'tags';
    }
    class Moment extends Date {
      zone = 'UTC';
    }

    const prices = new Prices([['ticket', 10]]);
    const clone = cloneDeep({
      prices,
      tags: new Tags(['x']),
      at: new Moment(5),
    });
    prices.currency.code = 'USD';
    expect(clone.prices.get('ticket')).toBe(10);
    expect(clone.prices.currency).toEqual({ code: 'EUR' });
    expect(clone.tags.label).toBe('tags');
    expect(clone.at.zone).toBe('UTC');
  });
});
