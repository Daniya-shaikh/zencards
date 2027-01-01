import { existsSync } from 'node:fs';
import { join } from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import authRouter from './routes/auth';
import cardsRouter from './routes/cards';

export function createApp(options: { limitAttempts?: boolean } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // On a host like Render the app sits behind a proxy, so trust it to tell us the real address.
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

  // Security headers. The site only loads its own files, plus Google Fonts.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // The API
  const api = express.Router();
  api.get('/', (_req, res) => {
    res.json({ name: 'Zencards API', message: 'Hello from Zencards' });
  });
  api.use('/auth', authRouter(options.limitAttempts !== false));
  api.use('/cards', cardsRouter);
  api.use((req: Request, res: Response) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });
  app.use('/api', api);

  // The website. After "npm run build" in web/, the server hands out those files,
  // so the site and the API live at one address.
  const webDist = join(__dirname, '..', '..', 'web', 'dist');
  if (existsSync(join(webDist, 'index.html'))) app.use(express.static(webDist));

  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });

  // Errors, always answered as JSON
  app.use((err: { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}
