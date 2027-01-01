export const COLUMNS = ['todo', 'doing', 'done'] as const;
export type Column = (typeof COLUMNS)[number];

// What the client may send when creating or replacing a card.
export interface CardInput {
  title: string;
  description: string;
  column: Column;
  important: boolean;
  dueDate: string | null; // ISO date string, or null for "no due date"
}

// What the server stores and returns.
export interface Card extends CardInput {
  id: number;
  createdAt: string;
  updatedAt: string;
}

// The logged-in person, as the API shows them. The password hash never leaves the server.
export interface AuthUser {
  id: number;
  email: string;
  name: string;
}
