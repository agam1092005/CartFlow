// CartFlow — Step 2: Basket Review (Minimalist, Responsive)

import { useState, useCallback, useRef } from 'react';
import SKUCard from './SKUCard.jsx';
import { createRecognizer, isSpeechSupported, speak } from '../utils/speechUtils.js';
import { applyVoiceEdit } from '../utils/hinglishParser.js';

export default function BasketReview({ items, muted, onUpdate, onCompare, loading }) {
  const [isEditListening, setIsEditListening] = useState(false);
  const [editTranscript,  setEditTranscript]  = useState('');
  const [editMessage,     setEditMessage]     = useState('');
  const recognizerRef = useRef(null);

  const handleEditMic = useCallback(() => {
    if (isEditListening) {
      recognizerRef.current?.stop();
      setIsEditListening(false);
      return;
    }

    setEditTranscript('');
    setEditMessage('');

    recognizerRef.current = createRecognizer({
      language: 'auto',
      onInterimResult: (t) => setEditTranscript(t),
      onFinalResult: (t) => {
        setEditTranscript(t);
        setIsEditListening(false);
        const { items: updated, message } = applyVoiceEdit(items, t);
        onUpdate(updated);
        setEditMessage(message);
        speak(message, muted);
        setTimeout(() => setEditMessage(''), 3000);
      },
      onEnd: () => setIsEditListening(false),
      onError: () => setIsEditListening(false),
      onNoiseDetected: () => setIsEditListening(false),
    });
    recognizerRef.current.start();
    setIsEditListening(true);
  }, [isEditListening, items, onUpdate, muted]);

  const handleQtyChange = useCallback((skuId, delta) => {
    onUpdate(items.map(item => {
      if (item.skuId !== skuId) return item;
      const newQty = Math.max(0, item.qty + delta);
      return newQty === 0 ? null : { ...item, qty: newQty };
    }).filter(Boolean));
  }, [items, onUpdate]);

  const handleDisambiguate = useCallback((skuId, newSkuId, newName) => {
    onUpdate(items.map(item =>
      item.skuId === skuId
        ? { ...item, skuId: newSkuId, name: newName, confidence: 95, needsDisambiguation: false, disambiguationOptions: [] }
        : item
    ));
    speak(`Got it — changed to ${newName}`, muted);
  }, [items, onUpdate, muted]);

  const handleRemove = useCallback((skuId) => {
    onUpdate(items.filter(i => i.skuId !== skuId));
  }, [items, onUpdate]);

  const validCount = items.filter(i => i.skuId).length;

  return (
    <div className="flex flex-col pb-28 md:pb-12 pt-6 gap-5 slide-up-enter">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-end justify-between border-b border-neutral-200 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Step 2</p>
          <h2 className="text-2xl font-bold text-neutral-950 tracking-tight mt-0.5">Your Basket</h2>
        </div>
        <p className="text-xs font-medium text-neutral-500">
          {validCount} item{validCount !== 1 ? 's' : ''} ready
        </p>
      </div>

      {/* ── Responsive SKU grid ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((item, idx) => (
          <SKUCard
            key={item.skuId || `unk-${idx}`}
            item={item}
            onQtyChange={handleQtyChange}
            onDisambiguate={handleDisambiguate}
            onRemove={handleRemove}
          />
        ))}
      </div>

      {/* ── Voice edit bar ─────────────────────────────────────────────── */}
      {isSpeechSupported() && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Voice edit</p>
            <p className="text-xs text-neutral-400 mt-0.5">
              Try: “Ande 6 kar do” · “Aloo add karo 2 kilo” · “Maggi hata do”
            </p>
            {editTranscript && (
              <p className="text-xs text-neutral-700 italic mt-1">“{editTranscript}”</p>
            )}
            {editMessage && (
              <p className="text-xs text-neutral-900 font-semibold mt-1">{editMessage}</p>
            )}
          </div>
          <button
            onClick={handleEditMic}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all self-start sm:self-center whitespace-nowrap ${
              isEditListening
                ? 'bg-neutral-950 text-white border-neutral-950'
                : 'bg-white text-neutral-900 border-neutral-300 hover:border-neutral-900'
            }`}
          >
            {isEditListening ? 'Stop listening' : 'Speak edit'}
          </button>
        </div>
      )}

      {/* ── Desktop CTA ────────────────────────────────────────────────── */}
      <div className="hidden md:flex justify-end pt-2">
        <button
          onClick={onCompare}
          disabled={validCount === 0 || loading}
          className="bg-neutral-950 hover:bg-neutral-800 text-white font-semibold px-8 py-3.5 rounded-full text-sm transition-all active:scale-[0.99] disabled:opacity-30 flex items-center gap-2"
        >
          {loading ? <><div className="spinner" /><span>Comparing…</span></> : <span>Compare Prices Across 5 Apps →</span>}
        </button>
      </div>

      {/* ── Mobile Fixed CTA ───────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-3 z-20">
        <button
          onClick={onCompare}
          disabled={validCount === 0 || loading}
          className="w-full bg-neutral-950 hover:bg-neutral-800 text-white font-semibold py-3.5 rounded-full text-sm transition-all active:scale-[0.99] disabled:opacity-30 flex items-center justify-center gap-2"
        >
          {loading ? <><div className="spinner" /><span>Comparing…</span></> : <span>Compare Prices Across 5 Apps →</span>}
        </button>
      </div>
    </div>
  );
}
