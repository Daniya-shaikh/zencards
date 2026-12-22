import type { Card, CardInput } from './types';

// For this task the cards live in memory, so they reset when the server restarts.
// The next task swaps this file for a real database.
const cards = new Map<number, Card>();
let nextId = 1;

export function listCards(): Card[] {
  return [...cards.values()];
}

export function getCard(id: number): Card | undefined {
  return cards.get(id);
}

export function createCard(input: CardInput): Card {
  const now = new Date().toISOString();
  const card: Card = { id: nextId++, ...input, createdAt: now, updatedAt: now };
  cards.set(card.id, card);
  return card;
}

// PUT replaces the whole card, so every field comes from the new input.
export function replaceCard(id: number, input: CardInput): Card | undefined {
  const existing = cards.get(id);
  if (!existing) return undefined;
  const updated: Card = { id, ...input, createdAt: existing.createdAt, updatedAt: new Date().toISOString() };
  cards.set(id, updated);
  return updated;
}

export function deleteCard(id: number): boolean {
  return cards.delete(id);
}
