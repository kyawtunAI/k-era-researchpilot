import { useEffect } from 'react'
import { X } from 'lucide-react'

// Reusable centered modal with a dimmed backdrop. Closes on Esc or backdrop click.
export function Modal({ open, onClose, title, children, maxW = 'max-w-sm' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/40 animate-fade-in" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-xl border border-gray-200 w-full ${maxW} p-5 animate-slide-up`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
