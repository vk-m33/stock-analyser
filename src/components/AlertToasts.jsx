export default function AlertToasts({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-72" role="status" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className="text-left bg-gray-900 border border-indigo-500/60 rounded-xl px-4 py-3 shadow-xl hover:border-indigo-400 transition-colors"
          title="Dismiss"
        >
          <p className="text-sm font-semibold text-white">{t.title}</p>
          <p className="text-xs text-gray-400 mt-0.5">{t.body}</p>
        </button>
      ))}
    </div>
  )
}
