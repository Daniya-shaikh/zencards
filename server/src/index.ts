import { createApp } from './app';
import { applySchema } from './db';

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  await applySchema(); // creates the tables on first run
  createApp().listen(PORT, () => {
    console.log(`Zencards API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Could not start the server:', err.message);
  process.exit(1);
});
