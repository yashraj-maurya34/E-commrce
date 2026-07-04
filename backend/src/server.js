import dotenv from 'dotenv';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env') });
console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API Key:", process.env.CLOUDINARY_API_KEY);
console.log("API Secret:", process.env.CLOUDINARY_API_SECRET ? "Loaded" : "Missing");

import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

connectDB().then((dbReady) => {
  app.locals.dbReady = dbReady;

  const server = app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });

  process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error);
    server.close(() => process.exit(1));
  });
});
