export default function ProgressBar({ percent = 0, showLabel = false, size = 'md' }) {
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="space-y-1">
      <div className={`w-full bg-slate-800 rounded-full overflow-hidden ${heights[size] || heights.md}`}>
        <div
          className="h-full bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400 rounded-full transition-all duration-700 ease-out"
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      {showLabel && (
        <div className="text-xs text-slate-500 text-right">{percent.toFixed(1)}% funded</div>
      )}
    </div>
  );
}
