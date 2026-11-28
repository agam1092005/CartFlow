// CartFlow — Step 4: Checkout Handoff (Minimalist Monochrome, Responsive)

import { useState, useCallback } from 'react';
import { PLATFORM_RULES } from '../data/catalog.js';

const APP_LINKS = {
  blinkit:   'https://blinkit.com/s/?q=',
  zepto:     'https://zeptonow.com/search?query=',
  instamart: 'https://www.swiggy.com/instamart/search?query=',
  bigbasket: 'https://www.bigbasket.com/ps/?q=',
  flipkart:  'https://www.flipkart.com/search?q=',
};

function buildListText(subcart) {
  const lines = subcart.items.map(i =>
    `• ${i.name} ${i.unit} ×${i.qty}  ₹${i.lineTotal}`
  );
  lines.push('');
  if (subcart.fees.handling  > 0) lines.push(`  Handling fee: +₹${subcart.fees.handling}`);
  if (subcart.fees.smallCart > 0) lines.push(`  Small-cart fee: +₹${subcart.fees.smallCart}`);
  lines.push(`  Total: ₹${subcart.total}`);
  return lines.join('\n');
}

function buildSearchQuery(items) {
  return items.map(i => `${i.name} ${i.unit}`).join(' ').replace(/\s+/g, '+');
}

function SubcartHandoffCard({ subcart }) {
  const [copied, setCopied] = useState(false);
  const rule     = PLATFORM_RULES[subcart.platform];
  const listText = buildListText(subcart);
  const searchQ  = buildSearchQuery(subcart.items);
  const appUrl   = (APP_LINKS[subcart.platform] || '') + encodeURIComponent(searchQ);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(listText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = listText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [listText]);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 bg-neutral-50">
          <div>
            <p className="text-sm font-bold text-neutral-950">{rule.name}</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              {subcart.items.length} item{subcart.items.length !== 1 ? 's' : ''} · {subcart.etaRange}
            </p>
          </div>
          <p className="text-xl font-bold text-neutral-950">₹{subcart.total}</p>
        </div>

        <div className="px-5 py-4 space-y-2">
          {subcart.items.map(item => (
            <div key={item.skuId} className="flex items-center justify-between text-sm">
              <span className="text-neutral-700 truncate">
                {item.name} <span className="text-neutral-400 text-xs">{item.unit}</span>
                {item.qty > 1 && <span className="text-neutral-500 text-xs font-medium"> ×{item.qty}</span>}
              </span>
              <span className="font-semibold text-neutral-950 ml-3">₹{item.lineTotal}</span>
            </div>
          ))}

          <div className="border-t border-neutral-100 pt-2.5 mt-2.5 space-y-1">
            <div className="flex justify-between text-xs text-neutral-500">
              <span>Items subtotal</span><span>₹{subcart.itemsTotal}</span>
            </div>
            {subcart.fees.handling > 0 && (
              <div className="flex justify-between text-xs text-neutral-500">
                <span>Handling</span><span>+₹{subcart.fees.handling}</span>
              </div>
            )}
            {subcart.fees.smallCart > 0 && (
              <div className="flex justify-between text-xs text-neutral-700 font-medium">
                <span>Small-cart fee</span><span>+₹{subcart.fees.smallCart}</span>
              </div>
            )}
            {subcart.fees.delivery === 0 && (
              <div className="flex justify-between text-xs text-neutral-700 font-medium">
                <span>Delivery</span><span>Free</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2 px-5 pb-5">
        <button
          onClick={handleCopy}
          className={`flex-1 py-2.5 rounded-full border text-xs font-semibold transition-all ${
            copied
              ? 'bg-neutral-900 border-neutral-900 text-white'
              : 'bg-white border-neutral-300 text-neutral-800 hover:border-neutral-900'
          }`}
        >
          {copied ? 'Copied' : 'Copy List'}
        </button>
        <a
          href={appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center py-2.5 rounded-full text-xs font-semibold bg-neutral-950 hover:bg-neutral-800 text-white transition-all"
        >
          Open App →
        </a>
      </div>
    </div>
  );
}

export default function CheckoutHandoff({ splitResult, monthlySaved, onReset }) {
  const { recommendation, bestSingle, bestSplit, savings } = splitResult;
  const isSplit  = recommendation === 'split' && bestSplit;
  const subcarts = isSplit ? bestSplit.subcarts : [bestSingle];

  return (
    <div className="flex flex-col pb-28 md:pb-12 pt-6 gap-6 slide-up-enter">

      {/* ── Summary Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Step 4</p>
          <h2 className="text-2xl font-bold text-neutral-950 tracking-tight mt-0.5">
            {isSplit ? 'Your Split Checkout Plan' : 'Your Checkout Plan'}
          </h2>
          {savings > 0 && (
            <p className="text-sm text-neutral-600 mt-1">
              Saved <span className="font-bold text-neutral-950">₹{savings}</span> on this basket
            </p>
          )}
        </div>

        {monthlySaved > 0 && (
          <div className="bg-neutral-950 text-white rounded-2xl px-5 py-3.5 self-start sm:self-auto">
            <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium">Saved this month</p>
            <p className="text-2xl font-bold mt-0.5">₹{monthlySaved.toLocaleString('en-IN')}</p>
          </div>
        )}
      </div>

      {/* ── Handoff Cards Grid ─────────────────────────────────────────── */}
      <div className={`grid grid-cols-1 ${subcarts.length > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
        {subcarts.map(sc => (
          <SubcartHandoffCard key={sc.platform} subcart={sc} />
        ))}
      </div>

      {/* ── OOS warning ────────────────────────────────────────────────── */}
      {isSplit && bestSplit.unroutable?.length > 0 && (
        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4">
          <p className="text-xs font-semibold text-neutral-900 mb-1">Items not available on these 2 apps:</p>
          <p className="text-xs text-neutral-600">
            {bestSplit.unroutable.map(i => i.name).join(', ')}
          </p>
        </div>
      )}

      {/* ── Desktop Reset ──────────────────────────────────────────────── */}
      <div className="hidden md:flex justify-end">
        <button
          onClick={onReset}
          className="border border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white font-semibold px-8 py-3 rounded-full text-sm transition-all"
        >
          Start New List
        </button>
      </div>

      {/* ── Mobile Fixed Reset ─────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-3 z-20">
        <button
          onClick={onReset}
          className="w-full border border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white font-semibold py-3.5 rounded-full text-sm transition-all"
        >
          Start New List
        </button>
      </div>
    </div>
  );
}
