import { Router, type Request, type Response } from 'express';
import { createCard, deleteCard, getCard, listCards, replaceCard } from '../store';
import { parseCardInput } from '../validation';

const router = Router();

// Turns the ":id" part of the URL into a number, or null if it is not a positive whole number.
function parseId(raw: string | string[] | undefined): number | null {
  if (typeof raw !== 'string') return null;
  return /^\d+$/.test(raw) && Number(raw) > 0 && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
}

function badId(res: Response) {
  return res.status(400).json({ error: 'Card id must be a positive whole number.' });
}

function notFound(res: Response, id: number) {
  return res.status(404).json({ error: `Card ${id} not found.` });
}

// GET /cards: list every card
router.get('/', (_req: Request, res: Response) => {
  res.status(200).json(listCards());
});

// GET /cards/:id: one card, or 404
router.get('/:id', (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  const card = getCard(id);
  return card ? res.status(200).json(card) : notFound(res, id);
});

// POST /cards: create a card, answers 201 with the new card
router.post('/', (req: Request, res: Response) => {
  const parsed = parseCardInput(req.body);
  if (!parsed.ok) return res.status(400).json({ error: 'Invalid card.', details: parsed.errors });
  const card = createCard(parsed.value);
  return res.status(201).location(`/cards/${card.id}`).json(card);
});

// PUT /cards/:id: replace a card, or 404
router.put('/:id', (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  const parsed = parseCardInput(req.body);
  if (!parsed.ok) return res.status(400).json({ error: 'Invalid card.', details: parsed.errors });
  const card = replaceCard(id, parsed.value);
  return card ? res.status(200).json(card) : notFound(res, id);
});

// DELETE /cards/:id: remove a card, answers 204 with no body, or 404
router.delete('/:id', (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  return deleteCard(id) ? res.status(204).end() : notFound(res, id);
});

export default router;
