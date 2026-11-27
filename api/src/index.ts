import { app } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';

async function main() {
  try {
    await connectDb();
  } catch (err) {
    console.error('MongoDB connection failed:', (err as Error).message);
  }
  app.listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT}`));
}

main();
