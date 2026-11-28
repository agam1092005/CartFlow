// CartFlow Backend — Optimize-cart route
// POST /api/optimize-cart  { items: ParsedItem[], threshold?: number, mode?: string }
// → SplitResult

const express = require('express');
const router  = express.Router();
const { optimizeCart } = require('../utils/splitSolver');

router.post('/', (req, res) => {
  const { items, threshold = 30, mode = 'cheapest' } = req.body;

  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'items (array) is required' });
  }

  try {
    const result = optimizeCart(items, Number(threshold), mode);
    res.json(result);
  } catch (err) {
    console.error('[optimize-cart]', err);
    res.status(500).json({ error: 'Optimization failed', message: err.message });
  }
});

module.exports = router;
