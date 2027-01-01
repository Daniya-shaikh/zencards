import { Router, type Request, type Response } from 'express';
import { createCard, deleteCard, getCard, listCards, replaceCard } from '../cardsRepo';
import { requireUser } from '../middleware/requireUser';
import { parseCardInput } from '../validation';

const router = Router();

// Every route below needs a logged-in user, and only touches that user's cards.
router.use(requireUser);

const me = (req: Request) => req.user!.id;

// Express 5 passes errors from async handlers to the error handler for us.

// Turns the ":id" part of the URL into a number, or null if it is not a positive whole number.
function parseId(raw: string | string[] | undefined): number | null {
  if (typeof raw !== 'string') return null;
  return /^\d+$/.test(raw) && Number(raw) > 0 && Number(raw) <= 2147483647 ? Number(raw) : null;
}

function badId(res: Response) {
  return res.status(400).json({ error: 'Card id must be a positive whole number.' });
}

function notFound(res: Response, id: number) {
  return res.status(404).json({ error: `Card ${id} not found.` });
}

// GET /cards: list every card
router.get('/', async (req: Request, res: Response) => {
  res.status(200).json(await listCards(me(req)));
});

// GET /cards/:id: one card, or 404
router.get('/:id', async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  const card = await getCard(me(req), id);
  return card ? res.status(200).json(card) : notFound(res, id);
});

// POST /cards: create a card, answers 201 with the new card
router.post('/', async (req: Request, res: Response) => {
  const parsed = parseCardInput(req.body);
  if (!parsed.ok) return res.status(400).json({ error: 'Invalid card.', details: parsed.errors });
  const card = await createCard(me(req), parsed.value);
  return res.status(201).location(`/cards/${card.id}`).json(card);
});

// PUT /cards/:id: replace a card, or 404
router.put('/:id', async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  const parsed = parseCardInput(req.body);
  if (!parsed.ok) return res.status(400).json({ error: 'Invalid card.', details: parsed.errors });
  const card = await replaceCard(me(req), id, parsed.value);
  return card ? res.status(200).json(card) : notFound(res, id);
});

// DELETE /cards/:id: remove a card, answers 204 with no body, or 404
router.delete('/:id', async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return badId(res);
  return (await deleteCard(me(req), id)) ? res.status(204).end() : notFound(res, id);
});

export default router;
