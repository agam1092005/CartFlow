// CartFlow — Minimalist SKU Card

function ConfidenceBadge({ confidence }) {
  const cls = confidence >= 85 ? 'conf-high' : confidence >= 70 ? 'conf-medium' : 'conf-low';
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {confidence}%
    </span>
  );
}

export default function SKUCard({ item, onQtyChange, onDisambiguate, onRemove }) {
  const bgClass = item.needsDisambiguation
    ? 'border-neutral-900 bg-neutral-50'
    : 'border-neutral-200 bg-white';

  return (
    <div className={`border rounded-2xl p-4 transition-all slide-up-enter flex flex-col justify-between ${bgClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-neutral-950 truncate">{item.name}</p>
            <ConfidenceBadge confidence={item.confidence} />
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            {item.unit}
            {item.pricePreference === 'cheapest' && (
              <span className="ml-1.5 text-neutral-800 font-medium">· Lowest unit price</span>
            )}
          </p>

          {item.needsDisambiguation && item.disambiguationOptions?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-neutral-700 font-medium mb-1.5">Did you mean:</p>
              <div className="flex flex-wrap gap-1.5">
                {item.disambiguationOptions.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => onDisambiguate(item.skuId, opt.id, opt.label.split(' ').slice(0, -1).join(' '))}
                    className="chip"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!item.skuId && (
            <p className="text-xs text-neutral-600 mt-1.5">Not found in catalog — will be skipped</p>
          )}
        </div>

        <button
          onClick={() => onRemove(item.skuId)}
          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors flex-shrink-0 text-neutral-400 hover:text-neutral-900"
          aria-label="Remove item"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {item.skuId && (
        <div className="flex items-center justify-end mt-3 pt-2.5 border-t border-neutral-100 gap-3">
          <button
            onClick={() => onQtyChange(item.skuId, -1)}
            className="w-7 h-7 flex items-center justify-center rounded-full border border-neutral-200 hover:border-neutral-900 transition-colors text-neutral-700 text-sm font-medium"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="text-sm font-semibold text-neutral-950 w-5 text-center">{item.qty}</span>
          <button
            onClick={() => onQtyChange(item.skuId, +1)}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-neutral-950 hover:bg-neutral-800 transition-colors text-white text-sm font-medium"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
