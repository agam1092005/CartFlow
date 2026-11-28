// CartFlow Backend — Hinglish Parser (CommonJS)
const { CATALOG } = require('../data/catalog');

const VOCAB_MAP = {
  doodh:'milk',dudh:'milk',anda:'eggs',ande:'eggs',muttai:'eggs',
  aloo:'potato',alu:'potato',aaloo:'potato',pyaaz:'onion',pyaz:'onion',
  kanda:'onion',dungri:'onion',tamatar:'tomato',tamaatar:'tomato',
  dhaniya:'coriander',dhania:'coriander','hara dhaniya':'coriander',kothmir:'coriander',
  'hari mirch':'green chilli',mirchi:'green chilli',mirch:'green chilli',
  adrak:'ginger',lehsun:'garlic',lasun:'garlic',lahasun:'garlic',
  kela:'banana',kele:'banana',nimbu:'lemon',nimboo:'lemon',
  seb:'apple',saib:'apple',atta:'wheat flour','chai patti':'tea',chai:'tea',
  namak:'salt',noon:'salt',chini:'sugar',shakkar:'sugar',cheeni:'sugar',
  tel:'cooking oil',chawal:'rice',maggi:'maggi noodles',megi:'maggi noodles',
  biscuit:'parle-g biscuits',biskut:'parle-g biscuits','parle g':'parle-g biscuits',
  chips:"lay's classic chips",lays:"lay's classic chips",dahi:'curd',doi:'curd',
  makkhan:'butter',makhan:'butter',paneer:'paneer',
  sasta:'__cheapest__',sasti:'__cheapest__',cheap:'__cheapest__',
};

const NUMBER_WORDS = {
  ek:1,do:2,teen:3,char:4,paanch:5,chhe:6,chah:6,saat:7,aath:8,nau:9,das:10,
  gyarah:11,barah:12,terah:13,dozen:12,darzan:12,'ek dozen':12,
  half:0.5,aadha:0.5,aadhaa:0.5,quarter:0.25,
};

const CORRECTION_TRIGGERS = [
  'nahi','naheen','nahin','actually','cancel','ki jagah','ke jagah',
  'matlab','nope','no wait','arre nahi','chhod','hata do','remove','i mean','mean',
];

const ITEM_DELIMITERS = /,\s*|\baur\b|\band\b|\bplus\b|\bbhi\b/gi;

function extractQuantity(text) {
  const t = text.trim().toLowerCase();
  const numMatch = t.match(/^(\d+\.?\d*)\s*(kg|kilo|g|gm|gram|ml|litre|liter|l\b|pack|packet|pkt|bottle|box|pc)?\s*/i);
  if (numMatch) {
    return { qty: parseFloat(numMatch[1]), unit: numMatch[2]||null, rest: t.slice(numMatch[0].length) };
  }
  for (const [word, num] of Object.entries(NUMBER_WORDS)) {
    const pattern = new RegExp(`^${word}\\s*(kg|kilo|gram|g|litre|liter|l\\b|ml|pack|packet|pkt|bottle)?\\s*`, 'i');
    const m = t.match(pattern);
    if (m) return { qty: num, unit: m[1]||null, rest: t.slice(m[0].length) };
  }
  return { qty: 1, unit: null, rest: t };
}

function normalizeText(text) {
  let t = text.toLowerCase().trim();
  const sortedKeys = Object.keys(VOCAB_MAP).sort((a,b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (t.includes(key)) t = t.replace(new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'gi'), VOCAB_MAP[key]);
  }
  return t;
}

function findSku(searchText) {
  const q = searchText.replace(/__cheapest__|__premium__/g,'').replace(/[-_]+/g,' ').toLowerCase().trim();
  if (!q) return null;
  let bestMatch = null; let bestScore = 0; let bestLen = 0;
  for (const sku of CATALOG) {
    for (const alias of sku.aliases) {
      const normAlias = alias.replace(/[-_]+/g,' ');
      if (q.includes(normAlias) || normAlias.includes(q)) {
        const score = normAlias===q?100:q.includes(normAlias)?90:normAlias.includes(q)?80:0;
        if (score > bestScore || (score === bestScore && normAlias.length > bestLen)) { bestScore=score; bestLen=normAlias.length; bestMatch=sku; }
      }
    }
    const nameLower = sku.name.toLowerCase(); const dispLower = sku.displayName.toLowerCase();
    if (nameLower.includes(q)||q.includes(nameLower)||dispLower.includes(q)||q.includes(dispLower)) {
      if (75 > bestScore) { bestScore=75; bestMatch=sku; }
    }
  }
  return bestScore >= 40 ? { sku: bestMatch, confidence: Math.min(bestScore,99) } : null;
}

function detectSelfCorrection(segment) {
  const s = segment.toLowerCase();
  for (const trigger of CORRECTION_TRIGGERS) {
    const idx = s.indexOf(trigger);
    if (idx !== -1) return { hasTrigger:true, before:segment.slice(0,idx).trim(), after:segment.slice(idx+trigger.length).trim() };
  }
  return { hasTrigger:false };
}

function parseSegment(segment) {
  if (!segment || segment.length < 2) return null;
  const { qty, unit } = extractQuantity(segment);
  const normalized = normalizeText(segment);
  const cleanSearch = normalized
    .replace(/\d+\.?\d*\s*(kg|g|gm|ml|l|litre|liter|pack|packet|pkt|bottle|pc)?/gi,'')
    .replace(/__cheapest__|__premium__/g,'')
    .replace(/\b(ek|do|teen|char|paanch|chhe|saat|aath|nau|das|barah|dozen|aadha|half)\b/gi,'')
    .trim();
  const pricePreference = normalized.includes('__cheapest__') ? 'cheapest'
    : normalized.includes('__premium__') ? 'premium' : 'default';
  const normClean = normalized.replace(/__cheapest__|__premium__/g,'').trim();
  const match = findSku(normClean) || findSku(cleanSearch);
  if (!match) return { skuId:null, name:segment.trim(), qty, unit, pricePreference, confidence:20, needsDisambiguation:true, disambiguationOptions:[] };
  const { sku, confidence:rawConf } = match;
  const finalSku = sku;
  const confidence = Math.min(rawConf, 99);
  let adjustedQty = qty;
  if (
    (finalSku.id === 'eggs-12' && adjustedQty === 12) ||
    (finalSku.id === 'eggs-6'  && adjustedQty === 6) ||
    (finalSku.id === 'lemon-4pk' && adjustedQty === 4) ||
    (finalSku.id === 'banana-6pk' && adjustedQty === 6) ||
    (finalSku.id === 'apple-4pk' && adjustedQty === 4)
  ) {
    adjustedQty = 1;
  }
  return { skuId:finalSku.id, name:finalSku.displayName, qty:adjustedQty, unit:unit||finalSku.unit, pricePreference, confidence, needsDisambiguation:confidence<75, disambiguationOptions:[], emoji:finalSku.emoji, category:finalSku.category };
}

function parseTranscript(transcript) {
  if (!transcript || !transcript.trim()) return { items:[], corrections:[] };
  const corrections = [];
  const cleanedTranscript = transcript
    .replace(/[—–]+(?=\s*(?:nahi|naheen|nahin|actually|cancel|ki jagah|ke jagah|matlab|nope|no wait|arre nahi|i mean))/gi, ' ')
    .replace(/[—–]+/g, ', ')
    .replace(/[.!?]+$/g, '');
  const rawSegments = cleanedTranscript.split(ITEM_DELIMITERS).map(s=>s.trim()).filter(Boolean);
  const rawItems = [];
  for (const segment of rawSegments) {
    const { hasTrigger, before, after } = detectSelfCorrection(segment);
    if (hasTrigger && before && after) {
      const cleanAfter = after.replace(/\b(kar\s*do|kar\s*de|karo|de\s*do|le\s*lo|chahiye)\b/gi, '').trim();
      corrections.push(`"${before}" → corrected to "${cleanAfter}"`);
      const ci = parseSegment(cleanAfter); if (ci) rawItems.push(ci);
    } else if (hasTrigger && after) {
      const cleanAfter = after.replace(/\b(kar\s*do|kar\s*de|karo|de\s*do|le\s*lo|chahiye)\b/gi, '').trim();
      if (rawItems.length > 0) { const r = rawItems.pop(); corrections.push(`Removed: "${r.name}"`); }
      const ci = parseSegment(cleanAfter); if (ci) rawItems.push(ci);
    } else {
      const item = parseSegment(segment); if (item) rawItems.push(item);
    }
  }
  const merged = [];
  for (const item of rawItems) {
    const existing = merged.find(m=>m.skuId===item.skuId);
    if (existing) existing.qty += item.qty;
    else merged.push({...item});
  }
  return { items:merged, corrections };
}

function buildVoiceSummary(items) {
  const count = items.filter(i=>i.skuId).length;
  return `Got ${count} item${count!==1?'s':''}. Comparing landed totals across 5 apps.`;
}

module.exports = { parseTranscript, buildVoiceSummary };
