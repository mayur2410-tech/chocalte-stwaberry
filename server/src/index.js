// Local / normal Node server. On Vercel, api/index.js is used instead.
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import app, { connectDB, handleErrors } from './app.js';

const PORT = process.env.PORT || 5000;

// Serve the built React app (after `npm run build`)
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}
handleErrors(app);

connectDB().catch((e) => console.error('MongoDB connection failed:', e.message));

app.listen(PORT, '0.0.0.0', (err) => {
  if (err) {
    console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Stop the other server first.` : err);
    process.exit(1);
  }
  console.log(`API running on http://localhost:${PORT}`);
});
