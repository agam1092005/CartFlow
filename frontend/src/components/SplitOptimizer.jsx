// CartFlow — Step 3: Split Cart Optimizer (Minimalist Monochrome, Responsive)

import { useState } from 'react';
import ThresholdHack from './ThresholdHack.jsx';
import { PLATFORM_RULES } from '../data/catalog.js';

function FeeRow({ label, amount }) {
  if (!amount) return null;
  return (
    <div className="flex items-center justify-between text-xs py-0.5 text-neutral-500">
      <span>{label}</span>
      <span>+ ₹{amount}</span>
    </div>
  );
}

function SubcartCard({ subcart }) {
  const rule = PLATFORM_RULES[subcart.platform];
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white overflow-hidden">
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
      >
        <div className="text-left">
          <p className="text-sm font-bold text-neutral-950">{rule.name}</p>
          <p className="text-xs text-neutral-500 mt-0.5">
            {subcart.items.length} item{subcart.items.length !== 1 ? 's' : ''} · {subcart.etaRange}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-neutral-950">₹{subcart.total}</p>
          <p className="text-[11px] text-neutral-400">landed</p>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-neutral-100">
          <div className="mt-3 space-y-1.5">
            {subcart.items.map(item => (
              <div key={item.skuId} className="flex items-center justify-between text-xs text-neutral-700">
                <span className="truncate">
                  {item.name} <span className="text-neutral-400">{item.unit}</span>
                  {item.qty > 1 && <span className="text-neutral-500 font-medium"> ×{item.qty}</span>}
                </span>
                <span className="font-semibold text-neutral-950 ml-3 flex-shrink-0">₹{item.lineTotal}</span>
              </div>
            ))}
          </div>

          {subcart.oosItems?.length > 0 && (
            <div className="mt-2 text-xs text-neutral-400 italic">
              {subcart.oosItems.map(i => i.name).join(', ')} unavailable here
            </div>
          )}

          <div className="mt-3 pt-2.5 border-t border-neutral-100">
            <div className="flex justify-between text-xs text-neutral-500 mb-0.5">
              <span>Subtotal</span>
              <span>₹{subcart.itemsTotal}</span>
            </div>
            <FeeRow label="Handling fee" amount={subcart.fees.handling} />
            <FeeRow label="Small-cart fee" amount={subcart.fees.smallCart} />
            <div className="flex justify-between text-sm font-bold text-neutral-950 mt-1.5">
              <span>Total</span>
              <span>₹{subcart.total}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AllAppsTable({ allSingleResults }) {
  const sorted = [...allSingleResults].sort((a, b) => a.total - b.total);
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
      <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200">
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          All apps — single order
        </p>
      </div>
      {sorted.map((r, i) => (
        <div
          key={r.platform}
          className={`flex items-center justify-between px-4 py-3 ${
            i < sorted.length - 1 ? 'border-b border-neutral-100' : ''
          }`}
        >
          <div>
            <p className="text-sm font-semibold text-neutral-900">{r.appName}</p>
            <p className="text-xs text-neutral-400">{r.etaRange}</p>
          </div>
          <div className="text-right flex items-center gap-3">
            {r.oosItems?.length > 0 && (
              <span className="text-[11px] text-neutral-600 bg-neutral-100 border border-neutral-200 rounded-full px-2 py-0.5">
                {r.oosItems.length} OOS
              </span>
            )}
            <div>
              <p className={`text-sm font-bold ${r.isBest ? 'text-neutral-950 underline underline-offset-4' : 'text-neutral-700'}`}>
                ₹{r.total}
              </p>
              <p className="text-[11px] text-neutral-400">
                ₹{r.itemsTotal}
                {r.fees.handling > 0  && ` + ₹${r.fees.handling} hdl`}
                {r.fees.smallCart > 0 && ` + ₹${r.fees.smallCart} fee`}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SplitOptimizer({
  splitResult, splitThreshold, splitMode,
  onThresholdChange, onModeChange, onCheckout,
}) {
  const { recommendation, bestSingle, bestSplit, savings, thresholdHacks, allSingleResults } = splitResult;
  const [showAllApps, setShowAllApps] = useState(false);

  const isSplit = recommendation === 'split' && bestSplit;
  const ruleBS  = PLATFORM_RULES[bestSingle.platform];

  return (
    <div className="flex flex-col pb-28 md:pb-12 pt-6 gap-5 slide-up-enter">

      {/* ── Verdict Banner ─────────────────────────────────────────────── */}
      {isSplit ? (
        <div className="bg-neutral-950 text-white rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                SmartSplit saves you
              </p>
              <p className="text-4xl font-bold tracking-tight mt-1">₹{savings}</p>
              <p className="text-xs text-neutral-400 mt-1">after all delivery &amp; handling fees</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-400">Combined total</p>
              <p className="text-2xl font-bold mt-0.5">₹{bestSplit.total}</p>
              <p className="text-xs text-neutral-300 mt-1">
                {bestSplit.appName1} + {bestSplit.appName2}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-neutral-950 text-white rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Best single app
              </p>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">{ruleBS.name}</p>
              <p className="text-xs text-neutral-400 mt-1">
                {savings > 0
                  ? `Split saves ₹${savings} — below your ₹${splitThreshold} threshold`
                  : 'Single app is already the optimal choice'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">₹{bestSingle.total}</p>
              <p className="text-xs text-neutral-400">landed total</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Side-by-Side Comparison + Controls (responsive 2-col on md+) ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-2xl border p-4 bg-white ${!isSplit ? 'border-neutral-950 ring-1 ring-neutral-950' : 'border-neutral-200'}`}>
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">Best single</p>
            <p className="text-xs font-semibold text-neutral-800 truncate">{ruleBS.name}</p>
            <p className="text-2xl font-bold text-neutral-950 mt-2">₹{bestSingle.total}</p>
            <p className="text-[11px] text-neutral-400 mt-0.5">{bestSingle.etaRange}</p>
          </div>

          {bestSplit ? (
            <div className={`rounded-2xl border p-4 bg-white ${isSplit ? 'border-neutral-950 ring-1 ring-neutral-950' : 'border-neutral-200 opacity-60'}`}>
              <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">SmartSplit</p>
              <p className="text-xs font-semibold text-neutral-800 truncate">
                {PLATFORM_RULES[bestSplit.app1].name} + {PLATFORM_RULES[bestSplit.app2].name}
              </p>
              <p className="text-2xl font-bold text-neutral-950 mt-2">₹{bestSplit.total}</p>
              {isSplit && (
                <p className="text-[11px] font-semibold text-neutral-900 mt-0.5">Save ₹{savings}</p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 opacity-50">
              <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">SmartSplit</p>
              <p className="text-xs text-neutral-400 mt-3">No cheaper split</p>
            </div>
          )}
        </div>

        {/* Slider & Mode controls */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-neutral-700">Only split if saving ≥</p>
              <p className="text-sm font-bold text-neutral-950">₹{splitThreshold}</p>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={splitThreshold}
              onChange={e => onThresholdChange(Number(e.target.value))}
              className="w-full mono-range"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
              <span>₹10</span>
              <span>₹100</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100">
            <p className="text-xs text-neutral-500 font-medium">Optimise for</p>
            <div className="flex rounded-full border border-neutral-200 p-0.5 bg-neutral-50">
              {[['cheapest', 'Cheapest'], ['fastest', 'Fastest ETA']].map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => onModeChange(k)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    splitMode === k ? 'bg-neutral-950 text-white' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Threshold Hack Banners ─────────────────────────────────────── */}
      {thresholdHacks.map((hack, i) => (
        <ThresholdHack key={i} hack={hack} />
      ))}

      {/* ── Itemised Sub-carts ─────────────────────────────────────────── */}
      {isSplit ? (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Your split plan</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bestSplit.subcarts.map(sc => (
              <SubcartCard key={sc.platform} subcart={sc} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Your order</p>
          <SubcartCard subcart={bestSingle} />
        </div>
      )}

      {/* ── All Apps Table Toggle ──────────────────────────────────────── */}
      <div>
        <button
          onClick={() => setShowAllApps(v => !v)}
          className="text-xs text-neutral-600 hover:text-neutral-950 font-semibold mb-2 underline underline-offset-4"
        >
          {showAllApps ? 'Hide all app prices' : 'Show all 5 app prices'}
        </button>
        {showAllApps && <AllAppsTable allSingleResults={allSingleResults} />}
      </div>

      {/* ── Desktop CTA ────────────────────────────────────────────────── */}
      <div className="hidden md:flex justify-end pt-2">
        <button
          onClick={onCheckout}
          className="bg-neutral-950 hover:bg-neutral-800 text-white font-semibold px-8 py-3.5 rounded-full text-sm transition-all active:scale-[0.99]"
        >
          Get Checkout Plan →
        </button>
      </div>

      {/* ── Mobile Fixed CTA ───────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-3 z-20">
        <button
          onClick={onCheckout}
          className="w-full bg-neutral-950 hover:bg-neutral-800 text-white font-semibold py-3.5 rounded-full text-sm transition-all active:scale-[0.99]"
        >
          Get Checkout Plan →
        </button>
      </div>
    </div>
  );
}
