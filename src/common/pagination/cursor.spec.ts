import { decodeCursor, encodeCursor } from './cursor.js';

const position = {
  createdAt: new Date('2026-12-31T10:15:30.123Z'),
  id: '3f8e1c0a-5b7d-4e2a-9c41-0d6f2b9a7e15',
};

function base64Url(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64url');
}

describe('cursor', () => {
  it('decodes an encoded position back to the same values', () => {
    expect(decodeCursor(encodeCursor(position))).toEqual(position);
  });

  it.each([
    ['an empty string', ''],
    ['plain text', 'not a cursor'],
    ['no separator', base64Url(position.id)],
    ['a wrong date', base64Url(`yesterday|${position.id}`)],
    ['a short date', base64Url(`2026-12-31|${position.id}`)],
    ['a wrong id', base64Url('2026-12-31T10:15:30.123Z|42')],
    ['an extra part', base64Url(`2026-12-31T10:15:30.123Z|${position.id}|x`)],
    ['extra characters', `${encodeCursor(position)}!`],
  ])('returns null for %s', (_case, cursor) => {
    expect(decodeCursor(cursor)).toBeNull();
  });
});
