// CartFlow — Hinglish NLP Parser
// Zero-key deterministic engine for Indian grocery speech recognition.
// Handles Hinglish, Hindi, Punjabi, Tamil, Marathi vocabulary, number words,
// mixed-language self-corrections, and colloquial SKU names.

import CATALOG from '../data/catalog.js';

// ── Vocabulary normalization map ──────────────────────────────────────────────
// Maps Indian-language grocery terms → canonical English search terms
const VOCAB_MAP = {
  // ── Dairy / Milk
  doodh: 'milk', dudh: 'milk', dugdh: 'milk', paal: 'milk',
  'amul gold': 'amul gold milk', 'amul doodh': 'amul gold milk',
  'full cream': 'full cream milk', 'toned milk': 'toned milk',
  dahi: 'curd', doi: 'curd', thayir: 'curd',
  makkhan: 'butter', makhan: 'butter',
  paneer: 'paneer', 'cottage cheese': 'paneer',
  ghee: 'ghee',

  // ── Eggs
  anda: 'eggs', ande: 'eggs', andan: 'eggs', anday: 'eggs',
  muttai: 'eggs', mande: 'eggs',

  // ── Bread
  'double roti': 'bread', pav: 'bread', roti: 'bread',

  // ── Vegetables
  aloo: 'potato', alu: 'potato', aaloo: 'potato', batata: 'potato',
  pyaaz: 'onion', pyaz: 'onion', kanda: 'onion', dungri: 'onion', vengayam: 'onion',
  tamatar: 'tomato', tamaatar: 'tomato', thakkali: 'tomato',
  bhindi: 'okra', bhendi: 'okra', vendakkai: 'okra',
  palak: 'spinach', keerai: 'spinach',
  gobhi: 'cauliflower', 'phool gobhi': 'cauliflower',
  gajar: 'carrot', carrot: 'carrot',
  matar: 'peas', 'hare matar': 'peas',

  // ── Fruits
  kela: 'banana', kele: 'banana', vazhai: 'banana',
  seb: 'apple', saib: 'apple', sebu: 'apple',
  nimbu: 'lemon', nimboo: 'lemon', elumichai: 'lemon',
  aam: 'mango', mangai: 'mango',
  angur: 'grapes',

  // ── Spices & Herbs
  dhaniya: 'coriander', dhania: 'coriander', 'hara dhaniya': 'coriander', kothmir: 'coriander',
  'hari mirch': 'green chilli', mirchi: 'green chilli', mirch: 'green chilli', 'hari mirchi': 'green chilli',
  adrak: 'ginger', inji: 'ginger',
  lehsun: 'garlic', lasun: 'garlic', poondu: 'garlic', lahasun: 'garlic',
  haldi: 'turmeric',
  jeera: 'cumin',
  namak: 'salt', noon: 'salt', uppu: 'salt',
  chini: 'sugar', shakkar: 'sugar', cheeni: 'sugar', sarkarai: 'sugar',

  // ── Staples
  atta: 'wheat flour', 'gehun ka atta': 'wheat flour', maida: 'maida flour',
  chawal: 'rice', basmati: 'basmati rice',
  dal: 'lentils', masoor: 'red lentil', moong: 'moong dal', urad: 'urad dal',

  // ── Oil
  tel: 'cooking oil', 'sarson ka tel': 'mustard oil', oil: 'cooking oil',

  // ── Beverages
  chai: 'tea', chay: 'tea', 'chai patti': 'tea', 'chai leaves': 'tea',
  coffee: 'nescafe coffee', nescafe: 'nescafe coffee',
  frooti: 'frooti mango drink',

  // ── Snacks / Instant
  maggi: 'maggi noodles', megi: 'maggi noodles', noodles: 'maggi noodles',
  biscuit: 'parle-g biscuits', biskut: 'parle-g biscuits', 'parle g': 'parle-g biscuits',
  chips: "lay's classic chips", lays: "lay's classic chips", namkeen: 'namkeen',
  cornflakes: 'cornflakes', 'corn flakes': 'cornflakes',

  // ── Personal care
  sabun: 'soap', soap: 'soap',
  shampoo: 'dove shampoo',
  toothpaste: 'colgate toothpaste', paste: 'colgate toothpaste', colgate: 'colgate toothpaste',

  // ── Price preference
  sasta: '__cheapest__', sasti: '__cheapest__', 'sabse sasta': '__cheapest__',
  cheap: '__cheapest__', budget: '__cheapest__', 'value wala': '__cheapest__',
  'accha wala': '__premium__', branded: '__premium__',
};

// ── Hindi/regional number words ───────────────────────────────────────────────
const NUMBER_WORDS = {
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5,
  chhe: 6, chah: 6, saat: 7, aath: 8, nau: 9, das: 10,
  gyarah: 11, barah: 12, terah: 13, chaudah: 14, pandrah: 15,
  solah: 16, satrah: 17, atharah: 18, unniis: 19, biis: 20,
  dozen: 12, darzan: 12, 'ek dozen': 12,
  half: 0.5, aadha: 0.5, aadhaa: 0.5, adha: 0.5,
  quarter: 0.25, paao: 0.25,
};

// ── Unit normalization ────────────────────────────────────────────────────────
const UNIT_NORMALIZER = {
  kilo: 'kg', kilogram: 'kg', kilograms: 'kg', kg: 'kg',
  gram: 'g', grams: 'g', gm: 'g', grm: 'g', grams: 'g',
  litre: 'L', liter: 'L', liters: 'L', litres: 'L', lt: 'L', ltr: 'L', l: 'L',
  ml: 'ml', milli: 'ml',
  packet: 'pkt', pack: 'pkt', pkt: 'pkt', packets: 'pkt', packs: 'pkt',
  piece: 'pc', pcs: 'pc', pieces: 'pc', pc: 'pc',
  bottle: 'btl', bottles: 'btl',
  box: 'box',
};

// ── Self-correction trigger words ─────────────────────────────────────────────
// When these appear, the item BEFORE the trigger is replaced by what comes AFTER
const CORRECTION_TRIGGERS = [
  'nahi', 'naheen', 'nahin', 'nahi nahi',
  'actually', 'actually nahi',
  'cancel', 'cancel karo', 'cancel that',
  'ki jagah', 'ke jagah',
  'matlab', 'matlab nahi',
  'replace', 'nope', 'no wait', 'wait wait',
  'arre nahi', 'chhod', 'chhodo',
  'hata do', 'remove',
  'nahi chahiye', 'chhad',
  'alag karo', 'alag kar',
  'mean', 'i mean',
];

// ── Delimiter patterns that separate items ────────────────────────────────────
const ITEM_DELIMITERS = /,\s*|\baur\b|\band\b|\bplus\b|\bbhi\b|\bsath mein\b/gi;

// ── Quantity patterns ─────────────────────────────────────────────────────────
const QTY_PATTERNS = [
  // "12 ande", "2 packet", "500g", "1.5 kg"
  /^(\d+\.?\d*)\s*(kg|g|gm|ml|l|litre|liter|pack|packet|pkt|bottle|pc|box)?\s*/i,
  // Hindi number words followed by unit
  /^(ek|do|teen|char|paanch|chhe|chah|saat|aath|nau|das|barah|dozen|darzan|aadha|half|quarter|paao)\s*(kg|g|litre|liter|ml|pack|packet|pkt|bottle)?\s*/i,
];

// ─────────────────────────────────────────────────────────────────────────────
// CORE PARSING FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extract quantity and unit from the start of a segment string.
 * Returns { qty, unit, rest } — the remaining text after consuming qty+unit.
 */
function extractQuantity(text) {
  const t = text.trim().toLowerCase();

  // Try exact numeric pattern first
  const numMatch = t.match(/^(\d+\.?\d*)\s*(kg|kilo|kilogram|g|gm|gram|ml|litre|liter|l\b|pack|packet|pkt|bottle|box|pc|piece)?\s*/i);
  if (numMatch) {
    const qty  = parseFloat(numMatch[1]);
    const rawU = (numMatch[2] || '').toLowerCase();
    const unit = UNIT_NORMALIZER[rawU] || rawU || null;
    return { qty, unit, rest: t.slice(numMatch[0].length) };
  }

  // Try Hindi number words
  for (const [word, num] of Object.entries(NUMBER_WORDS)) {
    const pattern = new RegExp(`^${word}\\s*(kg|kilo|gram|g|litre|liter|l\\b|ml|pack|packet|pkt|bottle)?\\s*`, 'i');
    const m = t.match(pattern);
    if (m) {
      const rawU = (m[1] || '').toLowerCase();
      const unit = UNIT_NORMALIZER[rawU] || rawU || null;
      return { qty: num, unit, rest: t.slice(m[0].length) };
    }
  }

  return { qty: 1, unit: null, rest: t };
}

/**
 * Normalize a text segment using VOCAB_MAP (longest-match, most specific first).
 */
function normalizeText(text) {
  let t = text.toLowerCase().trim();

  // Apply vocab map (sorted by length descending for greedy matching)
  const sortedKeys = Object.keys(VOCAB_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (t.includes(key)) {
      t = t.replace(new RegExp(`\\b${key}\\b`, 'gi'), VOCAB_MAP[key]);
    }
  }
  return t;
}

/**
 * Extract price preference flag from normalized text.
 */
function extractPricePreference(text) {
  if (text.includes('__cheapest__')) return 'cheapest';
  if (text.includes('__premium__'))  return 'premium';
  return 'default';
}

/**
 * Find best matching SKU from catalog using alias + name fuzzy match.
 * Returns { sku, confidence } or null.
 */
function findSku(searchText) {
  const q = searchText
    .replace(/__cheapest__|__premium__/g, '')
    .replace(/[-_]+/g, ' ')
    .toLowerCase()
    .trim();

  if (!q) return null;

  let bestMatch  = null;
  let bestScore  = 0;
  let bestLen    = 0;

  for (const sku of CATALOG) {
    // Check aliases (exact substring match)
    for (const alias of sku.aliases) {
      const normAlias = alias.replace(/[-_]+/g, ' ');
      if (q.includes(normAlias) || normAlias.includes(q)) {
        const score = normAlias === q ? 100
          : q.includes(normAlias)    ? 90
          : normAlias.includes(q)    ? 80
          : 0;
        if (score > bestScore || (score === bestScore && normAlias.length > bestLen)) {
          bestScore = score;
          bestLen   = normAlias.length;
          bestMatch = sku;
        }
      }
    }

    // Check display name / name
    const nameLower = sku.name.toLowerCase();
    const displayLower = sku.displayName.toLowerCase();
    if (nameLower.includes(q) || q.includes(nameLower) ||
        displayLower.includes(q) || q.includes(displayLower)) {
      const score = 75;
      if (score > bestScore) { bestScore = score; bestMatch = sku; }
    }

    // Token overlap score
    const qTokens   = q.split(/\s+/);
    const skuTokens = [...sku.aliases.join(' ').split(/\s+/),
                       ...sku.name.toLowerCase().split(/\s+/)];
    const overlap   = qTokens.filter(t => skuTokens.includes(t)).length;
    const score     = Math.round((overlap / Math.max(qTokens.length, 1)) * 70);
    if (score > bestScore) { bestScore = score; bestMatch = sku; }
  }

  return bestScore >= 40 ? { sku: bestMatch, confidence: Math.min(bestScore, 99) } : null;
}

/**
 * Detect whether a segment contains a self-correction trigger.
 * Returns { hasTrigger, before, after } where before/after are the text
 * on either side of the correction trigger.
 */
function detectSelfCorrection(segment) {
  const s = segment.toLowerCase();
  for (const trigger of CORRECTION_TRIGGERS) {
    const idx = s.indexOf(trigger);
    if (idx !== -1) {
      return {
        hasTrigger: true,
        before: segment.slice(0, idx).trim(),
        after:  segment.slice(idx + trigger.length).trim(),
      };
    }
  }
  return { hasTrigger: false };
}

/**
 * Find disambiguation options for low-confidence or ambiguous items.
 * Returns up to 3 candidate SKUs.
 */
function getDisambiguationOptions(searchText) {
  const q = searchText.toLowerCase().trim();
  const matches = [];

  for (const sku of CATALOG) {
    for (const alias of sku.aliases) {
      if (q.split(' ').some(word => alias.includes(word) || word.length > 3 && alias.includes(word.slice(0, -1)))) {
        if (!matches.find(m => m.id === sku.id)) {
          matches.push(sku);
        }
        break;
      }
    }
    if (matches.length >= 3) break;
  }

  return matches.map(s => ({ id: s.id, label: `${s.displayName} ${s.unit}` }));
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PARSER ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse a raw voice transcript (Hinglish / Hindi / regional) into structured items.
 *
 * @param {string} transcript  Raw speech-to-text output
 * @returns {{ items: ParsedItem[], corrections: string[] }}
 */
export function parseTranscript(transcript) {
  if (!transcript || !transcript.trim()) return { items: [], corrections: [] };

  const corrections = [];

  // Normalize em-dashes: keep dash before correction triggers as space, other dashes as comma delimiters
  const cleanedTranscript = transcript
    .replace(/[—–]+(?=\s*(?:nahi|naheen|nahin|actually|cancel|ki jagah|ke jagah|matlab|nope|no wait|arre nahi|i mean))/gi, ' ')
    .replace(/[—–]+/g, ', ')
    .replace(/[.!?]+$/g, '');

  // 1. Split on item delimiters
  const rawSegments = cleanedTranscript
    .split(ITEM_DELIMITERS)
    .map(s => s.trim())
    .filter(Boolean);

  // 2. Process each segment, tracking "current item stack" for corrections
  const rawItems = [];

  for (const segment of rawSegments) {
    // Detect self-correction
    const { hasTrigger, before, after } = detectSelfCorrection(segment);

    if (hasTrigger && before && after) {
      // 'before' in this same segment is superseded by 'after'
      const cleanAfter = after.replace(/\b(kar\s*do|kar\s*de|karo|de\s*do|le\s*lo|chahiye)\b/gi, '').trim();
      corrections.push(`"${before.trim()}" → corrected to "${cleanAfter}"`);
      const correctedItem = parseSegment(cleanAfter);
      if (correctedItem) rawItems.push(correctedItem);
    } else if (hasTrigger && after) {
      // Trigger appears at start → replaces last item
      const cleanAfter = after.replace(/\b(kar\s*do|kar\s*de|karo|de\s*do|le\s*lo|chahiye)\b/gi, '').trim();
      if (rawItems.length > 0) {
        const removed = rawItems.pop();
        corrections.push(`Removed: "${removed.name}"`);
      }
      const correctedItem = parseSegment(cleanAfter);
      if (correctedItem) rawItems.push(correctedItem);
    } else {
      // Normal segment
      const item = parseSegment(segment);
      if (item) rawItems.push(item);
    }
  }

  // 3. Merge duplicate SKUs (same skuId → sum qty)
  const merged = [];
  for (const item of rawItems) {
    const existing = merged.find(m => m.skuId === item.skuId);
    if (existing) {
      existing.qty += item.qty;
    } else {
      merged.push({ ...item });
    }
  }

  return { items: merged, corrections };
}

/**
 * Parse a single segment (after delimiter split and correction handling).
 */
function parseSegment(segment) {
  if (!segment || segment.length < 2) return null;

  // Extract quantity from the beginning
  const { qty, unit, rest } = extractQuantity(segment);

  // Also try quantity at the END of the segment
  // e.g. "ande 12", "doodh 2 litre"
  let searchText = rest || segment;
  const { qty: qtyEnd, unit: unitEnd, rest: restEnd } = extractQuantity(
    // flip — look for qty suffix by reversing token approach
    segment.replace(/^\d+\.?\d*\s*\w*\s*/, '').trim()
  );
  const finalQty  = qty > 1 ? qty : (qtyEnd > 1 ? qtyEnd : 1);
  const finalUnit = unit || unitEnd || null;

  // Normalize with vocab map
  const normalized   = normalizeText(segment);
  const cleanSearch  = normalized
    .replace(/\d+\.?\d*\s*(kg|g|gm|ml|l|litre|liter|pack|packet|pkt|bottle|pc)?/gi, '')
    .replace(/__cheapest__|__premium__/g, '')
    .replace(/\b(ek|do|teen|char|paanch|chhe|saat|aath|nau|das|barah|dozen|aadha|half)\b/gi, '')
    .trim();

  const pricePreference = extractPricePreference(normalized);

  if (!cleanSearch && !normalized) return null;

  // Find SKU — try normalized (preserving pack sizes like "4 pack", "12 eggs") first, then stripped search
  const normClean = normalized.replace(/__cheapest__|__premium__/g, '').trim();
  const match = findSku(normClean) || findSku(cleanSearch);

  if (!match) {
    // Unknown item — return a low-confidence placeholder
    return {
      skuId:          null,
      name:           segment.trim(),
      qty:            finalQty,
      unit:           finalUnit,
      pricePreference,
      confidence:     20,
      needsDisambiguation: true,
      disambiguationOptions: getDisambiguationOptions(segment),
    };
  }

  const { sku, confidence: rawConf } = match;

  // For "sasta" (cheapest) preference, pick the cheapest SKU variant
  // (For peanut butter: Sundrop vs Alpino — prefer lower-priced one)
  let finalSku = sku;
  if (pricePreference === 'cheapest') {
    // Check if there's a cheaper variant with similar name
    const siblings = CATALOG.filter(s =>
      s.category === sku.category &&
      s.aliases.some(a => sku.aliases.some(b =>
        a.split(' ').some(tok => b.includes(tok))
      ))
    );
    if (siblings.length > 1) {
      // Pick the one with lowest average price across in-stock platforms
      finalSku = siblings.reduce((best, s) => {
        const inStock = Object.keys(s.prices).filter(p => s.stock[p]);
        const avgPrice = inStock.length
          ? inStock.reduce((sum, p) => sum + s.prices[p], 0) / inStock.length
          : Infinity;
        const bestInStock = Object.keys(best.prices).filter(p => best.stock[p]);
        const bestAvg = bestInStock.length
          ? bestInStock.reduce((sum, p) => sum + best.prices[p], 0) / bestInStock.length
          : Infinity;
        return avgPrice < bestAvg ? s : best;
      }, siblings[0]);
    }
  }

  const confidence = Math.min(rawConf, 99);
  const needsDisambiguation = confidence < 75;

  // If the spoken number was actually the pack size (e.g. "12 ande" -> eggs-12, "6 ande" -> eggs-6), qty is 1
  let adjustedQty = finalQty;
  if (
    (finalSku.id === 'eggs-12' && adjustedQty === 12) ||
    (finalSku.id === 'eggs-6'  && adjustedQty === 6) ||
    (finalSku.id === 'lemon-4pk' && adjustedQty === 4) ||
    (finalSku.id === 'banana-6pk' && adjustedQty === 6) ||
    (finalSku.id === 'apple-4pk' && adjustedQty === 4)
  ) {
    adjustedQty = 1;
  }

  return {
    skuId:           finalSku.id,
    name:            finalSku.displayName,
    qty:             adjustedQty,
    unit:            finalUnit || finalSku.unit,
    pricePreference,
    confidence,
    needsDisambiguation,
    disambiguationOptions: needsDisambiguation
      ? getDisambiguationOptions(cleanSearch)
      : [],
    // carry through for display
    emoji:           finalSku.emoji,
    category:        finalSku.category,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// VOICE EDIT PARSER
// Apply a spoken edit command on top of an existing basket.
// Examples: "ande 6 kar do", "aloo add karo 2 kilo", "maggi hata do"
// ─────────────────────────────────────────────────────────────────────────────
export function applyVoiceEdit(currentItems, editTranscript) {
  const t = editTranscript.toLowerCase();
  const updated = [...currentItems];

  // "X hata do" / "remove X" / "X cancel"
  const removePatterns = [/(.+?)\s+hata\s*do/, /remove\s+(.+)/, /(.+?)\s+cancel/];
  for (const pat of removePatterns) {
    const m = t.match(pat);
    if (m) {
      const target = m[1].trim();
      const match  = findSku(normalizeText(target));
      if (match) {
        const idx = updated.findIndex(i => i.skuId === match.sku.id);
        if (idx !== -1) updated.splice(idx, 1);
        return { items: updated, message: `Removed ${match.sku.displayName}` };
      }
    }
  }

  // "X ki qty Y kar do" / "X N kar do"
  const qtyPatterns = [
    /(.+?)\s+(\d+)\s*kar\s*do/,
    /(.+?)\s+(\w+)\s*kar\s*do/,
    /(\w+)\s+(.+?)\s+add\s+karo/,
  ];
  for (const pat of qtyPatterns) {
    const m = t.match(pat);
    if (m) {
      const item = m[1]; const rawQty = m[2];
      const qty  = parseInt(rawQty) || NUMBER_WORDS[rawQty] || null;
      if (qty) {
        const match = findSku(normalizeText(item));
        if (match) {
          const idx = updated.findIndex(i => i.skuId === match.sku.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], qty };
            return { items: updated, message: `Updated ${match.sku.displayName} to ${qty}` };
          }
        }
      }
    }
  }

  // "X add karo" — parse fresh and merge
  const addPatterns = [/(.+?)\s+add\s+karo/, /add\s+karo\s+(.+)/, /(.+?)\s+bhi\s+le\s*lo/];
  for (const pat of addPatterns) {
    const m = t.match(pat);
    if (m) {
      const newItem = parseSegment(m[1].trim());
      if (newItem) {
        const idx = updated.findIndex(i => i.skuId === newItem.skuId);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], qty: updated[idx].qty + newItem.qty };
        } else {
          updated.push(newItem);
        }
        return { items: updated, message: `Added ${newItem.name}` };
      }
    }
  }

  // Fallback: re-parse the whole edit and merge
  const { items: newItems } = parseTranscript(editTranscript);
  if (newItems.length > 0) {
    for (const ni of newItems) {
      const idx = updated.findIndex(i => i.skuId === ni.skuId);
      if (idx !== -1) {
        updated[idx] = { ...updated[idx], qty: ni.qty };
      } else {
        updated.push(ni);
      }
    }
    return {
      items: updated,
      message: newItems.map(i => i.name).join(', ') + ' updated',
    };
  }

  return { items: updated, message: 'Could not understand edit, please try again' };
}
