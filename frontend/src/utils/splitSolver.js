// CartFlow — Split-Cart Optimizer
// Computes exact landed checkout totals across 5 platforms (5 single-app +
// 10 two-app split combinations) and recommends the cheapest plan.

import CATALOG, { PLATFORM_RULES, PLATFORMS, computeLandedCost } from '../data/catalog.js';

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Compute sub-cart details for an item list on a single platform
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {ParsedItem[]} items  — items to price on this platform
 * @param {string} platform     — 'blinkit' | 'zepto' | etc.
 * @param {CatalogSKU[]} catalog
 * @returns {{ platform, appName, items: PricedItem[], itemsTotal, fees, total, eta, oosItems }}
 */
function computeSubcart(items, platform, catalog) {
  const rule   = PLATFORM_RULES[platform];
  const priced = [];
  const oosItems = [];

  for (const item of items) {
    const sku = catalog.find(s => s.id === item.skuId);
    if (!sku) continue;

    if (!sku.stock[platform]) {
      oosItems.push(item);
      continue;
    }

    const unitPrice = sku.prices[platform];
    priced.push({
      ...item,
      unitPrice,
      lineTotal: unitPrice * item.qty,
      emoji:     sku.emoji,
      name:      sku.displayName,
      unit:      sku.unit,
    });
  }

  const itemsTotal = priced.reduce((s, i) => s + i.lineTotal, 0);
  const fees       = computeLandedCost(itemsTotal, platform);
  const etaMin     = rule.eta[0];
  const etaMax     = rule.eta[1];
  const eta        = Math.round((etaMin + etaMax) / 2);

  return {
    platform,
    appName:  rule.name,
    logo:     rule.logo,
    color:    rule.color,
    bgColor:  rule.bgColor,
    textColor:rule.textColor,
    items:    priced,
    itemsTotal,
    fees: {
      handling:  fees.handling,
      smallCart: fees.smallCart,
      delivery:  itemsTotal >= rule.freeDelivery ? 0 : rule.deliveryFee,
    },
    total:     fees.total,
    eta,
    etaRange:  `${etaMin}–${etaMax} min`,
    oosItems,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// SINGLE-APP: Compute landing total on one platform, routing OOS to alternates
// ─────────────────────────────────────────────────────────────────────────────
function computeSingleAppTotal(items, platform, catalog) {
  // For single-app: items OOS on this platform are simply marked unavailable
  return computeSubcart(items, platform, catalog);
}

// ─────────────────────────────────────────────────────────────────────────────
// SPLIT PAIR: For each item, assign to the cheaper available app in {p1, p2}.
// OOS items on p1 → try p2, and vice versa.
// ─────────────────────────────────────────────────────────────────────────────
function computeSplitPair(items, app1, app2, catalog) {
  const toApp1 = [];
  const toApp2 = [];
  const unroutable = [];

  for (const item of items) {
    const sku = catalog.find(s => s.id === item.skuId);
    if (!sku) { unroutable.push(item); continue; }

    const avail1 = sku.stock[app1];
    const avail2 = sku.stock[app2];

    if (!avail1 && !avail2) {
      unroutable.push(item);
    } else if (avail1 && !avail2) {
      toApp1.push(item);
    } else if (!avail1 && avail2) {
      toApp2.push(item);
    } else {
      // Both in stock — assign to cheaper platform
      const price1 = sku.prices[app1] * item.qty;
      const price2 = sku.prices[app2] * item.qty;
      if (price1 <= price2) toApp1.push(item);
      else                  toApp2.push(item);
    }
  }

  const subcart1 = computeSubcart(toApp1, app1, catalog);
  const subcart2 = computeSubcart(toApp2, app2, catalog);

  return {
    app1, app2,
    subcarts:   [subcart1, subcart2],
    total:      subcart1.total + subcart2.total,
    unroutable,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// THRESHOLD HACK DETECTOR
// Flags sub-carts within ₹15 of a free-delivery threshold
// ─────────────────────────────────────────────────────────────────────────────
function detectThresholdHacks(subcarts) {
  const hacks = [];

  for (const sc of subcarts) {
    if (!sc || sc.items.length === 0) continue;
    const rule = PLATFORM_RULES[sc.platform];
    if (!rule) continue;

    const gap = rule.freeDelivery - sc.itemsTotal;
    if (gap > 0 && gap <= 15) {
      // This sub-cart is within ₹15 of free delivery — a threshold hack opportunity
      const potentialSaving = sc.fees.smallCart; // the fee that would be waived

      // Suggest the cheapest available add-on item on this platform
      const cheapestAddOn = CATALOG
        .filter(s => s.stock[sc.platform] && s.prices[sc.platform] >= gap && s.prices[sc.platform] <= gap + 25)
        .sort((a, b) => a.prices[sc.platform] - b.prices[sc.platform])[0];

      hacks.push({
        platform:        sc.platform,
        appName:         rule.name,
        logo:            rule.logo,
        color:           rule.color,
        currentTotal:    sc.itemsTotal,
        threshold:       rule.freeDelivery,
        gap:             Math.ceil(gap),
        potentialSaving,
        suggestion: cheapestAddOn
          ? `Add ${cheapestAddOn.displayName} (₹${cheapestAddOn.prices[sc.platform]}) to waive ₹${potentialSaving} small-cart fee — net save ₹${potentialSaving - cheapestAddOn.prices[sc.platform] + gap > 0 ? Math.round(potentialSaving - (cheapestAddOn.prices[sc.platform] - gap)) : potentialSaving}`
          : `Add ₹${Math.ceil(gap)} more to waive ₹${potentialSaving} small-cart fee`,
        addOnItem: cheapestAddOn
          ? { id: cheapestAddOn.id, name: cheapestAddOn.displayName, price: cheapestAddOn.prices[sc.platform] }
          : null,
      });
    }
  }

  return hacks;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN OPTIMIZER ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Run the full split-cart optimization.
 *
 * @param {ParsedItem[]} items    — parsed basket items
 * @param {number}       threshold — min net savings (₹) to recommend a split
 * @param {'cheapest'|'fastest'} mode
 * @returns {SplitResult}
 */
export function optimizeCart(items, threshold = 30, mode = 'cheapest') {
  const validItems = items.filter(i => i.skuId);
  const catalog    = CATALOG;

  if (validItems.length === 0) {
    return { error: 'No valid items to optimize', items: [] };
  }

  // ── 1. Compute all 5 single-app totals ───────────────────────────────────
  const singleResults = PLATFORMS.map(p => computeSingleAppTotal(validItems, p, catalog));

  // Prefer platforms with all items in stock (oosItems.length === 0)
  const sortedSingle = [...singleResults].sort((a, b) => {
    if (a.oosItems.length !== b.oosItems.length) {
      return a.oosItems.length - b.oosItems.length;
    }
    return mode === 'fastest' ? a.eta - b.eta : a.total - b.total;
  });
  const bestSingle = sortedSingle[0];

  // ── 2. Compute all 10 two-app split pairs ────────────────────────────────
  const splitResults = [];
  for (let i = 0; i < PLATFORMS.length; i++) {
    for (let j = i + 1; j < PLATFORMS.length; j++) {
      const split = computeSplitPair(validItems, PLATFORMS[i], PLATFORMS[j], catalog);
      splitResults.push(split);
    }
  }

  // Prefer splits with 0 unroutable items
  const sortedSplits = [...splitResults].sort((a, b) => {
    if (a.unroutable.length !== b.unroutable.length) {
      return a.unroutable.length - b.unroutable.length;
    }
    return mode === 'fastest'
      ? Math.max(...a.subcarts.map(s => s.eta)) - Math.max(...b.subcarts.map(s => s.eta))
      : a.total - b.total;
  });
  const bestSplitRaw = sortedSplits[0];

  // ── 3. Compute net savings ────────────────────────────────────────────────
  const savings = bestSingle.total - bestSplitRaw.total;

  // ── 4. Apply threshold: only recommend split if savings ≥ threshold ───────
  const recommendSplit = savings >= threshold && bestSplitRaw.total > 0;

  // ── 5. Detect threshold hacks ─────────────────────────────────────────────
  const subcartsList = recommendSplit
    ? bestSplitRaw.subcarts
    : [bestSingle];
  const thresholdHacks = detectThresholdHacks(subcartsList);

  // ── 6. Build spoken verdict ───────────────────────────────────────────────
  let spokenVerdict;
  if (recommendSplit) {
    const sc  = bestSplitRaw.subcarts;
    const app1 = PLATFORM_RULES[bestSplitRaw.app1].name;
    const app2 = PLATFORM_RULES[bestSplitRaw.app2].name;
    const n1   = sc[0].items.length;
    const n2   = sc[1].items.length;
    spokenVerdict = `Splitting ${n1} item${n1 !== 1 ? 's' : ''} on ${app1} and ${n2} on ${app2} saves ${Math.round(savings)} rupees after all fees.`;
  } else {
    spokenVerdict = `${PLATFORM_RULES[bestSingle.platform].name} is cheapest at ₹${bestSingle.total} for the full basket.`;
  }

  // ── 7. All single results for the comparison table ───────────────────────
  const allSingleResults = singleResults.map(r => ({
    platform:    r.platform,
    appName:     r.appName,
    logo:        r.logo,
    color:       r.color,
    bgColor:     r.bgColor,
    textColor:   r.textColor,
    itemsTotal:  r.itemsTotal,
    fees:        r.fees,
    total:       r.total,
    eta:         r.eta,
    etaRange:    r.etaRange,
    oosItems:    r.oosItems,
    items:       r.items,
    isBest:      r.platform === bestSingle.platform,
  }));

  return {
    recommendation:   recommendSplit ? 'split' : 'single',
    bestSingle: {
      ...bestSingle,
      isBest: true,
    },
    bestSplit: recommendSplit ? {
      app1:        bestSplitRaw.app1,
      app2:        bestSplitRaw.app2,
      appName1:    PLATFORM_RULES[bestSplitRaw.app1].name,
      appName2:    PLATFORM_RULES[bestSplitRaw.app2].name,
      subcarts:    bestSplitRaw.subcarts,
      total:       bestSplitRaw.total,
      savings:     Math.round(savings),
      unroutable:  bestSplitRaw.unroutable,
    } : null,
    savings:          Math.round(savings),
    thresholdHacks,
    spokenVerdict,
    allSingleResults,
    itemCount:        validItems.length,
  };
}

/**
 * Quick summary string for the voice readback.
 */
export function buildVoiceSummary(items) {
  const count = items.filter(i => i.skuId).length;
  return `Got ${count} item${count !== 1 ? 's' : ''}. Comparing landed totals across 5 apps.`;
}
