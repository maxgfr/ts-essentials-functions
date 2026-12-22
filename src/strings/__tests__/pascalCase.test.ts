import { pascalCase } from '../pascalCase';

describe('pascalCase', () => {
  it.each([
    ['hello world', 'HelloWorld'],
    ['foo-bar', 'FooBar'],
    ['FOO_BAR', 'FooBar'],
    ['camelCase', 'CamelCase'],
    ['parseXMLFile', 'ParseXmlFile'],
    ['version 2', 'Version2'],
    ['', ''],
  ])('should convert %p', (input, expected) => {
    expect(pascalCase(input)).toBe(expected);
  });

  it('should throw TypeError for a non-string', () => {
    expect(() => pascalCase(1 as never)).toThrow(TypeError);
  });
});
