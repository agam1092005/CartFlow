// CartFlow — Monochrome Mic Button

export default function MicButton({ isListening, onClick, disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={isListening ? 'Stop recording' : 'Start recording'}
      className={`
        relative flex items-center justify-center
        w-16 h-16 sm:w-20 sm:h-20 rounded-full
        transition-all duration-200 select-none
        focus:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300
        ${isListening
          ? 'bg-neutral-950 shadow-lg mic-ring'
          : 'bg-neutral-950 hover:bg-neutral-800 shadow-md'
        }
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
      `}
    >
      {isListening ? (
        <div className="flex items-end gap-1 h-7">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="wave-bar"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>
      ) : (
        <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none"/>
          <path d="M5 10a7 7 0 0014 0" strokeLinecap="round"/>
          <line x1="12" y1="20" x2="12" y2="17" strokeLinecap="round"/>
          <line x1="9"  y1="20" x2="15" y2="20" strokeLinecap="round"/>
        </svg>
      )}

      {isListening && (
        <span className="absolute inset-0 rounded-full border border-neutral-400 opacity-60 animate-ping" />
      )}
    </button>
  );
}
