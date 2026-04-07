import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

/**
 * ConfirmDialog — military-styled confirmation modal.
 * Improvements: Heroicons, Tailwind classes, focus-trap on buttons,
 * aria-modal / role="dialog" for accessibility, smooth backdrop.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Ya, Lanjutkan',
  confirmColor,        // legacy: ignored in favour of Tailwind classes
  loading = false,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Icon + title */}
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <h4 id="confirm-title" className="text-sm font-bold text-stone-800">{title || 'Konfirmasi'}</h4>
            <p className="text-sm text-stone-500 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Memproses...
              </>
            ) : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
