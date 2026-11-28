// CartFlow — Root Application
// Minimalist monochrome UI, responsive mobile-to-desktop layout,
// voiceover OFF by default with explicit On/Off toggle.

import { useState, useCallback, useRef } from 'react';
import LanguageSelector from './components/LanguageSelector.jsx';
import VoiceCapture     from './components/VoiceCapture.jsx';
import BasketReview     from './components/BasketReview.jsx';
import SplitOptimizer   from './components/SplitOptimizer.jsx';
import CheckoutHandoff  from './components/CheckoutHandoff.jsx';
import { optimizeCart } from './utils/splitSolver.js';
import { speak, stopSpeaking } from './utils/speechUtils.js';

function getStoredSavings() {
  try { return parseInt(sessionStorage.getItem('cf_monthly') || '1247', 10); } catch { return 1247; }
}
function addSavings(amount) {
  try {
    const v = getStoredSavings() + amount;
    sessionStorage.setItem('cf_monthly', String(v));
    return v;
  } catch { return getStoredSavings() + amount; }
}

const STEP_LABELS = ['Capture', 'Basket', 'Compare', 'Checkout'];

export default function App() {
  const [step,           setStep]           = useState(1);
  const [language,       setLanguage]       = useState('auto');
  const [items,          setItems]          = useState([]);
  const [splitResult,    setSplitResult]    = useState(null);
  const [splitThreshold, setSplitThreshold] = useState(30);
  const [splitMode,      setSplitMode]      = useState('cheapest');
  const [muted,          setMuted]          = useState(true); // Voiceover OFF by default
  const [monthlySaved,   setMonthlySaved]   = useState(getStoredSavings);
  const [loading,        setLoading]        = useState(false);
  const thresholdRef = useRef(splitThreshold);
  const modeRef      = useRef(splitMode);

  thresholdRef.current = splitThreshold;
  modeRef.current      = splitMode;

  const handleVoiceDone = useCallback((parsedItems) => {
    if (!parsedItems || parsedItems.length === 0) return;
    setItems(parsedItems);
    setStep(2);
    speak(
      `Got ${parsedItems.length} item${parsedItems.length !== 1 ? 's' : ''}. Comparing landed totals across 5 apps.`,
      muted
    );
  }, [muted]);

  const handleBasketUpdate = useCallback((updatedItems) => {
    setItems(updatedItems);
  }, []);

  const handleCompare = useCallback(() => {
    setLoading(true);
    const result = optimizeCart(items, thresholdRef.current, modeRef.current);
    setSplitResult(result);
    setLoading(false);
    setStep(3);

    fetch('/api/optimize-cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, threshold: thresholdRef.current, mode: modeRef.current }),
    }).catch(() => {});
  }, [items]);

  const handleThresholdChange = useCallback((newThreshold) => {
    setSplitThreshold(newThreshold);
    if (items.length > 0) {
      const result = optimizeCart(items, newThreshold, modeRef.current);
      setSplitResult(result);
    }
  }, [items]);

  const handleModeChange = useCallback((newMode) => {
    setSplitMode(newMode);
    if (items.length > 0) {
      const result = optimizeCart(items, thresholdRef.current, newMode);
      setSplitResult(result);
    }
  }, [items]);

  const handleCheckout = useCallback(() => {
    if (splitResult) {
      const saved = splitResult.savings || 0;
      if (saved > 0) {
        const newTotal = addSavings(saved);
        setMonthlySaved(newTotal);
      }
      if (splitResult.spokenVerdict) {
        speak(splitResult.spokenVerdict, muted);
      }
    }
    setStep(4);
  }, [splitResult, muted]);

  const handleReset = useCallback(() => {
    stopSpeaking();
    setStep(1);
    setItems([]);
    setSplitResult(null);
  }, []);

  const handleBack = useCallback(() => {
    setStep(s => Math.max(1, s - 1));
  }, []);

  const toggleVoiceover = useCallback(() => {
    setMuted(m => {
      const next = !m;
      if (next) stopSpeaking();
      return next;
    });
  }, []);

  return (
    <div className="cartflow-shell">
      {/* ── Top Navigation Bar ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors text-neutral-700"
                aria-label="Go back"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <span className="text-lg font-bold tracking-tight text-neutral-950">CartFlow</span>
            <span className="hidden sm:inline-block text-xs text-neutral-400 font-medium pl-2 border-l border-neutral-200">
              {STEP_LABELS[step - 1]}
            </span>
          </div>

          {/* Step progress (desktop center) */}
          <div className="hidden md:flex items-center gap-1.5">
            {STEP_LABELS.map((label, idx) => {
              const s = idx + 1;
              const active = s === step;
              const done = s < step;
              return (
                <span
                  key={label}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                    active
                      ? 'bg-neutral-950 text-white'
                      : done
                        ? 'bg-neutral-100 text-neutral-800'
                        : 'text-neutral-400'
                  }`}
                >
                  {s}. {label}
                </span>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {step >= 2 && monthlySaved > 0 && (
              <div className="hidden sm:flex items-center bg-neutral-100 border border-neutral-200 rounded-full px-3 py-1">
                <span className="text-xs font-semibold text-neutral-800">
                  ₹{monthlySaved.toLocaleString('en-IN')} saved
                </span>
              </div>
            )}

            <button
              onClick={toggleVoiceover}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                !muted
                  ? 'bg-neutral-950 text-white border-neutral-950'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
              }`}
              aria-pressed={!muted}
              title="Toggle spoken voiceover replies"
            >
              <span>{!muted ? 'Voiceover: On' : 'Voiceover: Off'}</span>
            </button>
          </div>
        </div>

        {/* Language bar on Step 1 + mobile step dots */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {step === 1 && (
            <div className="pb-2.5 pt-0.5">
              <LanguageSelector value={language} onChange={setLanguage} />
            </div>
          )}
          <div className="flex md:hidden items-center justify-center gap-1.5 pb-2">
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                className={`step-dot ${s === step ? 'step-dot-active' : s < step ? 'step-dot-done' : 'step-dot-idle'}`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* ── Main Content ───────────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6">
        {step >= 2 && monthlySaved > 0 && (
          <div className="sm:hidden flex items-center justify-center bg-neutral-100 border-b border-neutral-200 py-1.5 -mx-4 px-4 mb-2">
            <span className="text-xs font-medium text-neutral-700">
              ₹{monthlySaved.toLocaleString('en-IN')} saved this month
            </span>
          </div>
        )}

        {step === 1 && (
          <VoiceCapture
            language={language}
            muted={muted}
            onDone={handleVoiceDone}
          />
        )}

        {step === 2 && (
          <BasketReview
            items={items}
            muted={muted}
            onUpdate={handleBasketUpdate}
            onCompare={handleCompare}
            loading={loading}
          />
        )}

        {step === 3 && splitResult && (
          <SplitOptimizer
            splitResult={splitResult}
            splitThreshold={splitThreshold}
            splitMode={splitMode}
            onThresholdChange={handleThresholdChange}
            onModeChange={handleModeChange}
            onCheckout={handleCheckout}
            muted={muted}
          />
        )}

        {step === 4 && splitResult && (
          <CheckoutHandoff
            splitResult={splitResult}
            monthlySaved={monthlySaved}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}
