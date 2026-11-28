// CartFlow — Speech utilities
// Wraps Web Speech API (SpeechRecognition + SpeechSynthesis) with:
//   - Indian language / accent support
//   - Noise detection (silence timeout + confidence gating)
//   - Graceful fallback to text input
//   - Mute-aware TTS

/** Language codes for the Web Speech API, mapped to CartFlow UI labels */
export const LANGUAGE_CODES = {
  auto:     'en-IN',
  hinglish: 'hi-IN',
  hindi:    'hi-IN',
  english:  'en-IN',
  tamil:    'ta-IN',
  punjabi:  'pa-IN',
  marathi:  'mr-IN',
};

/** Check if browser supports SpeechRecognition */
export function isSpeechSupported() {
  return !!(
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

/** Check if browser supports SpeechSynthesis */
export function isTTSSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// ─────────────────────────────────────────────────────────────────────────────
// TTS — Text-to-Speech helper
// ─────────────────────────────────────────────────────────────────────────────

let currentUtterance = null;

/**
 * Speak a message aloud (unless muted).
 * @param {string}  text
 * @param {boolean} muted
 * @param {object}  opts    — { rate, pitch, lang, onEnd }
 */
export function speak(text, muted = false, opts = {}) {
  if (!isTTSSupported() || muted || !text) return;

  window.speechSynthesis.cancel(); // stop any current speech

  const utter    = new SpeechSynthesisUtterance(text);
  utter.lang     = opts.lang  || 'en-IN';
  utter.rate     = opts.rate  || 0.95;
  utter.pitch    = opts.pitch || 1.05;
  utter.volume   = 1;

  // Prefer an Indian English voice when available
  const voices = window.speechSynthesis.getVoices();
  const indianVoice = voices.find(v =>
    v.lang === 'en-IN' || v.name.includes('India') || v.name.includes('Ravi')
  );
  if (indianVoice) utter.voice = indianVoice;

  if (opts.onEnd) utter.onend = opts.onEnd;
  currentUtterance = utter;
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (isTTSSupported()) window.speechSynthesis.cancel();
}

// ─────────────────────────────────────────────────────────────────────────────
// SPEECH RECOGNITION — Streaming recognizer factory
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create a configured SpeechRecognition instance.
 *
 * @param {object} options
 * @param {string}   options.language         — CartFlow language key
 * @param {function} options.onInterimResult  — (transcript: string) => void
 * @param {function} options.onFinalResult    — (transcript: string, confidence: number) => void
 * @param {function} options.onNoiseDetected  — () => void  (silence / noise event)
 * @param {function} options.onError          — (error: string) => void
 * @param {function} options.onEnd            — () => void
 * @returns {{ start, stop, recognizer }}
 */
export function createRecognizer({
  language       = 'auto',
  onInterimResult = () => {},
  onFinalResult   = () => {},
  onNoiseDetected = () => {},
  onError         = () => {},
  onEnd           = () => {},
}) {
  if (!isSpeechSupported()) {
    return { start: () => {}, stop: () => {}, recognizer: null };
  }

  const SR        = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec       = new SR();
  rec.lang        = LANGUAGE_CODES[language] || 'en-IN';
  rec.continuous  = true;
  rec.interimResults = true;
  rec.maxAlternatives = 2;

  let silenceTimer  = null;
  let fullTranscript = '';
  const SILENCE_MS  = 4000;
  const NOISE_CONF  = 0.60;

  function resetSilenceTimer() {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      // 4s silence — notify noise/silence event but keep existing items
      onNoiseDetected();
    }, SILENCE_MS);
  }

  rec.onstart = () => { resetSilenceTimer(); };

  rec.onresult = (event) => {
    resetSilenceTimer();
    let interimText = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result     = event.results[i];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;

      if (result.isFinal) {
        // Check for low confidence (possible noise)
        if (confidence !== undefined && confidence < NOISE_CONF) {
          onNoiseDetected();
          return;
        }
        fullTranscript += (fullTranscript ? ' ' : '') + transcript;
        onFinalResult(fullTranscript.trim(), confidence);
      } else {
        interimText += transcript;
        onInterimResult((fullTranscript + ' ' + interimText).trim());
      }
    }
  };

  rec.onspeechend = () => {
    clearTimeout(silenceTimer);
  };

  rec.onerror = (event) => {
    clearTimeout(silenceTimer);
    if (event.error === 'no-speech') {
      onNoiseDetected();
    } else if (event.error === 'not-allowed') {
      onError('Microphone access denied. Please allow mic access and reload.');
    } else if (event.error === 'network') {
      onError('Network error during voice recognition. Please check your connection.');
    } else {
      onError(`Voice recognition error: ${event.error}`);
    }
  };

  rec.onend = () => {
    clearTimeout(silenceTimer);
    onEnd();
  };

  return {
    start:      () => { fullTranscript = ''; rec.start(); },
    stop:       () => { clearTimeout(silenceTimer); try { rec.stop(); } catch (_) {} },
    getTranscript: () => fullTranscript,
    recognizer: rec,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// WAVEFORM ANIMATION DATA
// ─────────────────────────────────────────────────────────────────────────────

/** Generate animated waveform bar heights (pseudo-random on each call) */
export function getWaveformBars(count = 7) {
  return Array.from({ length: count }, (_, i) => ({
    id:    i,
    delay: `${(i * 0.15).toFixed(2)}s`,
    height: `${30 + Math.random() * 70}%`,
  }));
}
