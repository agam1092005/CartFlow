// CartFlow — Language Selector component (monochrome Hinge-inspired)

const LANGUAGES = [
  { key: 'auto',     label: 'Auto'     },
  { key: 'hinglish', label: 'Hinglish' },
  { key: 'hindi',    label: 'हिंदी'    },
  { key: 'english',  label: 'English'  },
  { key: 'tamil',    label: 'தமிழ்'    },
  { key: 'punjabi',  label: 'ਪੰਜਾਬੀ'   },
  { key: 'marathi',  label: 'मराठी'    },
];

export default function LanguageSelector({ value, onChange }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
      {LANGUAGES.map(lang => (
        <button
          key={lang.key}
          onClick={() => onChange(lang.key)}
          className={`whitespace-nowrap text-xs px-3 py-1 rounded-full font-medium transition-all border ${
            value === lang.key
              ? 'bg-neutral-950 text-white border-neutral-950'
              : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
