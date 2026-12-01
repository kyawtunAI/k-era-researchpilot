import { cn } from '@/lib/utils'

const variants = {
  primary:   'bg-slate-800 hover:bg-slate-900 active:bg-slate-950 text-white shadow-sm font-semibold',
  secondary: 'bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-200 shadow-sm',
  ghost:     'hover:bg-gray-100 active:bg-gray-200 text-gray-600 hover:text-gray-900',
  danger:    'bg-white hover:bg-red-50 text-red-600 border border-red-200',
  outline:   'border border-gray-200 hover:border-slate-400 bg-white hover:bg-slate-50 text-gray-600 hover:text-slate-700 shadow-sm',
  soft:      'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200',
  dark:      'bg-gray-900 hover:bg-gray-800 text-white shadow-sm font-semibold',
}
const sizes = {
  xs:   'px-2.5 py-1 text-xs',
  sm:   'px-3 py-1.5 text-xs font-medium',
  md:   'px-4 py-2 text-sm',
  lg:   'px-5 py-2.5 text-sm font-semibold',
  icon: 'p-1.5',
}

export function Button({ children, variant = 'primary', size = 'md', className, disabled, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg transition-all duration-100 select-none',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-1',
        'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
        variants[variant], sizes[size], className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
