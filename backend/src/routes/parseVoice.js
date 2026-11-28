// CartFlow Backend — Voice parse route
// POST /api/parse-voice  { transcript: string, language?: string }
// → { items: ParsedItem[], corrections: string[], summary: string }

const express = require('express');
const router  = express.Router();
const { parseTranscript, buildVoiceSummary } = require('../utils/hinglishParser');

router.post('/', (req, res) => {
  const { transcript, language = 'auto' } = req.body;

  if (!transcript || typeof transcript !== 'string') {
    return res.status(400).json({ error: 'transcript (string) is required' });
  }

  try {
    const { items, corrections } = parseTranscript(transcript, language);
    const summary = buildVoiceSummary(items);
    res.json({ items, corrections, summary, transcript });
  } catch (err) {
    console.error('[parse-voice]', err);
    res.status(500).json({ error: 'Parse failed', message: err.message });
  }
});

module.exports = router;
