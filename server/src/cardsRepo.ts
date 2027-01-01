import type { QueryResultRow } from 'pg';
import { getPool } from './db';
import type { Card, CardInput, Column } from './types';

// The columns of the "cards" table, as the pg library returns them.
interface CardRow extends QueryResultRow {
  id: number;
  title: string;
  description: string;
  status: Column;
  important: boolean;
  due_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

// Turns a database row into the card shape the API sends out.
function toCard(row: CardRow): Card {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    column: row.status,
    important: row.important,
    dueDate: row.due_date ? row.due_date.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

// Every query uses $1, $2 ... placeholders, never string concatenation,
// so user input can not change the meaning of the SQL.
// Every query also filters on user_id, so a person can only ever reach their own cards.

export async function listCards(userId: number): Promise<Card[]> {
  const { rows } = await getPool().query<CardRow>('SELECT * FROM cards WHERE user_id = $1 ORDER BY created_at, id', [userId]);
  return rows.map(toCard);
}

export async function getCard(userId: number, id: number): Promise<Card | undefined> {
  const { rows } = await getPool().query<CardRow>('SELECT * FROM cards WHERE id = $1 AND user_id = $2', [id, userId]);
  return rows[0] ? toCard(rows[0]) : undefined;
}

export async function createCard(userId: number, input: CardInput): Promise<Card> {
  const { rows } = await getPool().query<CardRow>(
    `INSERT INTO cards (user_id, title, description, status, important, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, input.title, input.description, input.column, input.important, input.dueDate],
  );
  return toCard(rows[0]);
}

// PUT replaces the whole card, so every field comes from the new input.
export async function replaceCard(userId: number, id: number, input: CardInput): Promise<Card | undefined> {
  const { rows } = await getPool().query<CardRow>(
    `UPDATE cards
        SET title = $3, description = $4, status = $5, important = $6, due_date = $7,
            updated_at = now()
      WHERE id = $1 AND user_id = $2
      RETURNING *`,
    [id, userId, input.title, input.description, input.column, input.important, input.dueDate],
  );
  return rows[0] ? toCard(rows[0]) : undefined;
}

export async function deleteCard(userId: number, id: number): Promise<boolean> {
  const result = await getPool().query('DELETE FROM cards WHERE id = $1 AND user_id = $2', [id, userId]);
  return (result.rowCount ?? 0) > 0;
}
