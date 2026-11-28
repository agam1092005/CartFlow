// CartFlow — Express API Server
// Runs on port 3001, serves /api/catalog, /api/parse-voice, /api/optimize-cart
// Zero API keys required — all logic is deterministic.

const express = require('express');
const cors    = require('cors');

const catalogRouter   = require('./routes/catalog');
const parseRouter     = require('./routes/parseVoice');
const optimizeRouter  = require('./routes/optimizeCart');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev-friendly)
app.use((req, _res, next) => {
  const ts = new Date().toISOString().slice(11, 23);
  console.log(`[${ts}] ${req.method} ${req.url}`);
  next();
});

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'cartflow-api', version: '1.0.0' });
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/catalog',       catalogRouter);
app.use('/api/parse-voice',   parseRouter);
app.use('/api/optimize-cart', optimizeRouter);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🛒 CartFlow API running on http://0.0.0.0:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Catalog: http://localhost:${PORT}/api/catalog\n`);
});
