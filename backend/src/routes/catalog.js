// CartFlow Backend — Catalog route
// GET /api/catalog  → returns all 40 SKUs + platform fee rules

const express = require('express');
const router  = express.Router();
const { CATALOG }  = require('../data/catalog');
const PLATFORM_RULES = require('../data/platformRules');

router.get('/', (_req, res) => {
  res.json({
    catalog:       CATALOG,
    platformRules: PLATFORM_RULES,
    platforms:     Object.keys(PLATFORM_RULES),
  });
});

module.exports = router;
