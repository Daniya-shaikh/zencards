import { COLUMNS, type CardInput, type Column } from './types';

export type ParseResult = { ok: true; value: CardInput } | { ok: false; errors: string[] };

// Checks a request body and turns it into a clean CardInput.
// Only "title" is required. Everything else has a default. Unknown fields are ignored.
export function parseCardInput(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, errors: ['Request body must be a JSON object.'] };
  }
  const data = body as Record<string, unknown>;
  const errors: string[] = [];

  let title = '';
  if (typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('"title" is required and must be a non-empty string.');
  } else if (data.title.trim().length > 200) {
    errors.push('"title" must be 200 characters or fewer.');
  } else {
    title = data.title.trim();
  }

  let description = '';
  if (data.description !== undefined) {
    if (typeof data.description !== 'string') errors.push('"description" must be a string.');
    else if (data.description.length > 2000) errors.push('"description" must be 2000 characters or fewer.');
    else description = data.description;
  }

  let column: Column = 'todo';
  if (data.column !== undefined) {
    if (typeof data.column === 'string' && (COLUMNS as readonly string[]).includes(data.column)) {
      column = data.column as Column;
    } else {
      errors.push(`"column" must be one of: ${COLUMNS.join(', ')}.`);
    }
  }

  let important = false;
  if (data.important !== undefined) {
    if (typeof data.important === 'boolean') important = data.important;
    else errors.push('"important" must be true or false.');
  }

  let dueDate: string | null = null;
  if (data.dueDate !== undefined && data.dueDate !== null) {
    const parsed = typeof data.dueDate === 'string' ? new Date(data.dueDate) : null;
    if (parsed === null || Number.isNaN(parsed.getTime())) {
      errors.push('"dueDate" must be a valid date string such as "2026-12-24", or null.');
    } else {
      dueDate = parsed.toISOString();
    }
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: { title, description, column, important, dueDate } };
}
