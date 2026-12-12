import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dns from 'node:dns';
import api from './routes/api.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dooms-desert';

// Some Windows/ISP DNS setups can't resolve mongodb+srv records from Node
// ("querySrv ECONNREFUSED"). Public resolvers fix that. Not needed on Vercel.
if (!process.env.VERCEL && MONGODB_URI.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
}

// One shared connection, reused across serverless invocations
let connecting = null;
export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
      .then(() => console.log('MongoDB connected'))
      .catch((e) => {
        connecting = null;
        throw e;
      });
  }
  return connecting;
}

const app = express();
app.set('trust proxy', true);
app.use(cors());
app.use(express.json({ limit: '20kb' }));

app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (e) {
    next(Object.assign(new Error('Database connection failed: ' + e.message), { status: 503 }));
  }
});

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
);
app.use('/api', api);

export default app;

export function handleErrors(app) {
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
  });
}
