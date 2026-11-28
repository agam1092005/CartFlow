// CartFlow — Step 1: Voice Capture (Minimalist, Responsive)

import { useState, useCallback, useEffect, useRef } from 'react';
import MicButton from './MicButton.jsx';
import { parseTranscript } from '../utils/hinglishParser.js';
import { createRecognizer, isSpeechSupported, speak } from '../utils/speechUtils.js';
import { PRESETS } from '../data/presets.js';

export default function VoiceCapture({ language, muted, onDone }) {
  const [isListening,    setIsListening]    = useState(false);
  const [transcript,     setTranscript]     = useState('');
  const [interimText,    setInterimText]    = useState('');
  const [noiseDetected,  setNoiseDetected]  = useState(false);
  const [micError,       setMicError]       = useState('');
  const [showFallback,   setShowFallback]   = useState(!isSpeechSupported());
  const [fallbackText,   setFallbackText]   = useState('');
  const [parsedCount,    setParsedCount]    = useState(0);
  const [corrections,    setCorrections]    = useState([]);

  const recognizerRef = useRef(null);
  const noiseTimerRef = useRef(null);

  const buildRecognizer = useCallback(() => {
    if (recognizerRef.current) recognizerRef.current.stop();

    recognizerRef.current = createRecognizer({
      language,
      onInterimResult: (text) => {
        setInterimText(text);
        setNoiseDetected(false);
      },
      onFinalResult: (text) => {
        setTranscript(text);
        setInterimText('');
        setNoiseDetected(false);
        const { items, corrections: corrs } = parseTranscript(text);
        setParsedCount(items.filter(i => i.skuId).length);
        setCorrections(corrs);
      },
      onNoiseDetected: () => {
        setNoiseDetected(true);
        speak("Couldn't hear clearly over the noise. Repeat just the last item.", muted);
        clearTimeout(noiseTimerRef.current);
        noiseTimerRef.current = setTimeout(() => setNoiseDetected(false), 5000);
      },
      onError: (err) => {
        setMicError(err);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  }, [language, muted]);

  useEffect(() => { buildRecognizer(); }, [buildRecognizer]);

  useEffect(() => () => {
    recognizerRef.current?.stop();
    clearTimeout(noiseTimerRef.current);
  }, []);

  const handleMicClick = useCallback(() => {
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }
    setMicError('');
    setNoiseDetected(false);
    buildRecognizer();
    setTimeout(() => {
      recognizerRef.current?.start();
      setIsListening(true);
    }, 50);
  }, [isListening, buildRecognizer]);

  const handleSubmit = useCallback((rawText) => {
    const text = (rawText || transcript || fallbackText).trim();
    if (!text) return;
    recognizerRef.current?.stop();
    setIsListening(false);

    const { items, corrections: corrs } = parseTranscript(text);
    setCorrections(corrs);
    if (items.length > 0) {
      onDone(items);
    } else {
      setMicError('Could not recognise any grocery items. Please try again.');
    }
  }, [transcript, fallbackText, onDone]);

  const handlePreset = useCallback((preset) => {
    recognizerRef.current?.stop();
    setIsListening(false);
    setTranscript(preset.transcript);
    setInterimText('');
    setNoiseDetected(false);
    setMicError('');
    setParsedCount(preset.items.filter(i => i.skuId).length);
    speak(`${preset.label} loaded. ${preset.items.length} items ready.`, muted);
    onDone(preset.items);
  }, [muted, onDone]);

  const handleFallbackSubmit = useCallback((e) => {
    e.preventDefault();
    handleSubmit(fallbackText);
  }, [fallbackText, handleSubmit]);

  const displayText = interimText || transcript;

  return (
    <div className="flex flex-col pb-36 md:pb-12 pt-6 sm:pt-10 gap-6 slide-up-enter">

      {/* ── Editorial Hero ─────────────────────────────────────────────── */}
      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-2">
          Voice Grocery Optimizer
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 leading-[1.15]">
          Speak your list.
          <br />
          <span className="text-neutral-400 font-medium">Pay the lowest total.</span>
        </h1>
        <p className="text-sm text-neutral-500 mt-3 leading-relaxed">
          Hinglish, Hindi, Tamil, Punjabi, or Marathi — we clean self-corrections and compare all 5 quick-commerce apps after fees.
        </p>
      </div>

      {/* ── Noise banner ───────────────────────────────────────────────── */}
      {noiseDetected && (
        <div className="noise-banner flex items-start gap-3 bg-neutral-100 border border-neutral-300 rounded-2xl p-4">
          <span className="text-sm font-bold text-neutral-900">!</span>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Background noise detected</p>
            <p className="text-xs text-neutral-600 mt-0.5">Speak closer or tap a sample preset below</p>
          </div>
        </div>
      )}

      {/* ── Error banner ───────────────────────────────────────────────── */}
      {micError && (
        <div className="flex items-start gap-3 bg-neutral-100 border border-neutral-300 rounded-2xl p-4">
          <span className="text-sm font-bold text-neutral-900">!</span>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Voice error</p>
            <p className="text-xs text-neutral-600 mt-0.5">{micError}</p>
            {!isSpeechSupported() && (
              <button
                className="mt-1.5 text-xs font-medium text-neutral-900 underline"
                onClick={() => setShowFallback(true)}
              >
                Switch to text input →
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Transcript / Fallback Card ─────────────────────────────────── */}
      {!showFallback ? (
        <div className="min-h-[140px] bg-white rounded-2xl border border-neutral-200 p-5 flex flex-col justify-between">
          {displayText ? (
            <p className="text-base text-neutral-900 leading-relaxed">
              {displayText}
              {interimText && <span className="text-neutral-400 italic"> ...</span>}
            </p>
          ) : (
            <div className="my-auto py-4 text-center">
              <p className="text-sm text-neutral-400">
                {isListening
                  ? 'Listening… speak naturally in Hinglish or English'
                  : 'Tap the mic below and say your list, e.g. “Do packet Amul Gold, 12 ande, multigrain bread”'}
              </p>
            </div>
          )}

          {(corrections.length > 0 || (parsedCount > 0 && !isListening)) && (
            <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                {corrections.map((c, i) => (
                  <div key={i} className="text-xs text-neutral-600">
                    Corrected: <span className="font-medium text-neutral-900">{c}</span>
                  </div>
                ))}
              </div>
              {parsedCount > 0 && !isListening && (
                <span className="text-xs font-semibold bg-neutral-950 text-white rounded-full px-3 py-1">
                  {parsedCount} item{parsedCount !== 1 ? 's' : ''} detected
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleFallbackSubmit} className="flex flex-col gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Type your list in English or Hinglish
          </label>
          <textarea
            className="transcript-input min-h-[130px] bg-white border border-neutral-200 rounded-2xl p-4 text-sm text-neutral-900"
            placeholder="e.g. Do packet Amul Gold, brown bread—nahi multigrain kar de—12 ande, Maggi 4-pack, aur sasta peanut butter"
            value={fallbackText}
            onChange={e => setFallbackText(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!fallbackText.trim()}
              className="bg-neutral-950 hover:bg-neutral-800 text-white rounded-full px-6 py-2.5 font-semibold text-sm disabled:opacity-30 transition-colors"
            >
              Parse List →
            </button>
          </div>
        </form>
      )}

      {/* ── Desktop inline mic & actions ───────────────────────────────── */}
      {!showFallback && (
        <div className="hidden md:flex items-center justify-between bg-white border border-neutral-200 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-4">
            <MicButton isListening={isListening} onClick={handleMicClick} />
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                {isListening ? 'Listening… tap to stop' : 'Tap to speak your list'}
              </p>
              <p className="text-xs text-neutral-500">
                Supports mixed Hindi-English &amp; mid-sentence corrections
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isSpeechSupported() && (
              <button
                onClick={() => setShowFallback(true)}
                className="text-xs text-neutral-500 hover:text-neutral-900 underline"
              >
                Type instead
              </button>
            )}
            {(transcript || fallbackText) && !isListening && (
              <button
                onClick={() => handleSubmit()}
                className="bg-neutral-950 hover:bg-neutral-800 text-white px-6 py-2.5 rounded-full font-semibold text-sm transition-colors"
              >
                Review Basket →
              </button>
            )}
          </div>
        </div>
      )}

      {showFallback && isSpeechSupported() && (
        <div className="text-center md:text-left">
          <button
            onClick={() => setShowFallback(false)}
            className="text-xs text-neutral-500 hover:text-neutral-900 underline"
          >
            ← Back to voice input
          </button>
        </div>
      )}

      {/* ── Sample Presets ─────────────────────────────────────────────── */}
      <div>
        <p className="text-xs font-semibold text-neutral-400 mb-3 uppercase tracking-wider">
          Sample voice presets
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESETS.map(preset => (
            <button
              key={preset.id}
              onClick={() => handlePreset(preset)}
              className="text-left bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-900 rounded-2xl p-4 transition-all active:scale-[0.99] group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-neutral-900">
                  {preset.label.replace(/^[^\w]+/, '')}
                </span>
                <span className="text-xs text-neutral-400 group-hover:text-neutral-900 transition-colors">→</span>
              </div>
              <p className="text-xs text-neutral-500">{preset.description}</p>
              <p className="text-[11px] text-neutral-400 mt-2 line-clamp-2 italic">
                “{preset.transcript}”
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Mobile Fixed Bottom Mic Bar ────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-neutral-200 z-20">
        <div className="flex flex-col items-center py-3 px-4 gap-2">
          {!showFallback && (
            <MicButton isListening={isListening} onClick={handleMicClick} />
          )}

          {(transcript || fallbackText) && !isListening && (
            <button
              onClick={() => handleSubmit()}
              className="w-full bg-neutral-950 text-white py-3 rounded-full font-semibold text-sm transition-colors active:scale-[0.99]"
            >
              Review Basket →
            </button>
          )}

          {!isListening && !transcript && !showFallback && (
            <div className="flex items-center gap-3">
              <p className="text-xs text-neutral-500">Tap &amp; speak your list</p>
              {isSpeechSupported() && (
                <button
                  onClick={() => setShowFallback(true)}
                  className="text-xs text-neutral-400 underline"
                >
                  Type instead
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
