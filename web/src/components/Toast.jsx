import { useEffect } from 'react';
import { CheckCircle, AlertTriangle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: 'bg-emerald-950/90 border-emerald-700/50 text-emerald-200',
    error: 'bg-red-950/90 border-red-700/50 text-red-200',
    warning: 'bg-yellow-950/90 border-yellow-700/50 text-yellow-200',
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" />,
  };

  return (
    <div className={`fixed top-20 right-4 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border backdrop-blur-lg transition-all ${styles[type] || styles.success}`}>
      {icons[type] || icons.success}
      <span className="text-sm font-medium max-w-xs">{message}</span>
      <button onClick={onClose} className="ml-2 p-0.5 rounded-full hover:bg-white/10 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
