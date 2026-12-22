import { objectToFormData } from '../objectToFormData';

describe('objectToFormData', () => {
  it('should append text, arrays and nested objects', () => {
    const form = objectToFormData({
      name: 'Alice',
      age: 30,
      tags: ['a', { b: 1 }],
      address: { city: 'Paris' },
    });
    expect([...form.entries()]).toEqual([
      ['name', 'Alice'],
      ['age', '30'],
      ['tags[0]', 'a'],
      ['tags[1]', '{"b":1}'],
      ['address', '{"city":"Paris"}'],
    ]);
  });

  it('should append files', () => {
    const form = objectToFormData({ file: new Blob(['x']) });
    expect(form.get('file')).toBeInstanceOf(Blob);
  });
});
