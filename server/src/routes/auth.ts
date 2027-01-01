import { hash, verify } from '@node-rs/argon2';
import { Router, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { parseLogin, parseRegister } from '../authValidation';
import { loadUser } from '../middleware/requireUser';
import { COOKIE_NAME, cookieOptions, createSession, deleteSession } from '../sessions';
import { createUser, findUserByEmail } from '../usersRepo';

// Argon2id with the library's defaults (19 MiB of memory, 2 passes), which is the
// minimum OWASP recommends. A random salt is added to every hash automatically.

// When an email is unknown we still check against this fake hash, so a wrong email
// and a wrong password take about the same time and look the same to an attacker.
let fakeHash: Promise<string> | undefined;
const getFakeHash = () => (fakeHash ??= hash('this-is-not-a-real-password'));

export default function authRouter(limitAttempts: boolean) {
  const router = Router();

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20, // 20 tries per 15 minutes per address
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
  });
  const guard = limitAttempts ? [limiter] : [];

  async function startSession(res: Response, userId: number) {
    const token = await createSession(userId);
    res.cookie(COOKIE_NAME, token, cookieOptions());
  }

  // POST /api/auth/register: make an account and log in
  router.post('/register', ...guard, async (req: Request, res: Response) => {
    const parsed = parseRegister(req.body);
    if (!parsed.ok) return res.status(400).json({ error: 'Invalid sign-up.', details: parsed.errors });
    const { email, name, password } = parsed.value;
    const user = await createUser(email, name, await hash(password));
    if (!user) return res.status(409).json({ error: 'An account with this email already exists.' });
    await startSession(res, user.id);
    return res.status(201).json({ user });
  });

  // POST /api/auth/login
  router.post('/login', ...guard, async (req: Request, res: Response) => {
    const parsed = parseLogin(req.body);
    if (!parsed.ok) return res.status(400).json({ error: 'Invalid log-in.', details: parsed.errors });
    const found = await findUserByEmail(parsed.value.email);
    const ok = await verify(found?.passwordHash ?? (await getFakeHash()), parsed.value.password).catch(() => false);
    if (!found || !ok) return res.status(401).json({ error: 'Email or password is wrong.' });
    await startSession(res, found.id);
    return res.status(200).json({ user: { id: found.id, email: found.email, name: found.name } });
  });

  // POST /api/auth/logout: ends this session on the server too, not only in the browser
  router.post('/logout', async (req: Request, res: Response) => {
    const token: unknown = req.cookies?.[COOKIE_NAME];
    if (typeof token === 'string' && token !== '') await deleteSession(token);
    res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
    return res.status(204).end();
  });

  // GET /api/auth/me: who is logged in? (user is null when nobody is)
  router.get('/me', async (req: Request, res: Response) => {
    res.status(200).json({ user: (await loadUser(req)) ?? null });
  });

  return router;
}
