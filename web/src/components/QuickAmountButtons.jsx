const AMOUNTS = [
  { value: '0.1', label: '0.1 ETH' },
  { value: '0.5', label: '0.5 ETH' },
  { value: '1', label: '1.0 ETH' },
];

export default function QuickAmountButtons({ onSelect, disabled = false }) {
  return (
    <div className="flex gap-2">
      {AMOUNTS.map((amt) => (
        <button
          key={amt.value}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(amt.value)}
          className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-300 hover:text-rose-400 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {amt.label}
        </button>
      ))}
    </div>
  );
}
