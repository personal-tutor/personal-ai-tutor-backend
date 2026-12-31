import { isUUID } from 'class-validator';

// The place of an item in a newest-first list. The id orders the items that
// were created at the same moment.
// A `Date` keeps milliseconds, so the database column must do the same
// (`timestamptz(3)`). With microseconds a page edge can repeat or skip items.
export interface CursorPosition {
  createdAt: Date;
  id: string;
}

export function encodeCursor({ createdAt, id }: CursorPosition): string {
  const text = `${createdAt.toISOString()}|${id}`;

  return Buffer.from(text, 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string): CursorPosition | null {
  const text = Buffer.from(cursor, 'base64url').toString('utf8');
  const [date = '', id = ''] = text.split('|');
  const createdAt = new Date(date);

  if (Number.isNaN(createdAt.getTime()) || !isUUID(id)) {
    return null;
  }

  // Parsing is lenient, so accept only the exact text that we would write.
  return encodeCursor({ createdAt, id }) === cursor ? { createdAt, id } : null;
}
