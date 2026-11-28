// CartFlow — Threshold Hack Banner (Minimalist Monochrome)

export default function ThresholdHack({ hack }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl p-4 bg-neutral-100 border border-neutral-300">
      <span className="text-xs font-bold uppercase tracking-wider bg-neutral-950 text-white px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5">
        Tip
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-neutral-950">
          Threshold Hack — {hack.appName}
        </p>
        <p className="text-xs text-neutral-700 mt-0.5 leading-relaxed">
          {hack.suggestion}
        </p>
        {hack.addOnItem && (
          <div className="mt-2 inline-flex items-center bg-white border border-neutral-300 rounded-full px-3 py-1">
            <span className="text-[11px] font-semibold text-neutral-900">
              Add {hack.addOnItem.name} (₹{hack.addOnItem.price}) → waive ₹{hack.potentialSaving} fee
            </span>
          </div>
        )}
        <p className="text-[11px] text-neutral-500 mt-1.5">
          Cart ₹{hack.currentTotal} · Free-delivery cutoff ₹{hack.threshold} · Gap ₹{hack.gap}
        </p>
      </div>
    </div>
  );
}
