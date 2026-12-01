import { cn } from '@/lib/utils'

const variants = {
  default: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
  success: 'bg-green-50 text-green-700 ring-1 ring-green-200',
  warning: 'bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200',
  error:   'bg-red-50 text-red-600 ring-1 ring-red-200',
  purple:  'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
  muted:   'bg-gray-100 text-gray-500 ring-1 ring-gray-200',
  slate:    'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
}

export function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
