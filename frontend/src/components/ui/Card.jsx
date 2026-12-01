import { cn } from '@/lib/utils'

export function Card({ children, className, onClick }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white border border-gray-200 rounded-xl',
        onClick && 'cursor-pointer transition-all duration-150 hover:border-gray-300 hover:shadow-md',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className }) {
  return <div className={cn('px-5 py-4 border-b border-gray-100', className)}>{children}</div>
}

export function CardTitle({ children, className }) {
  return <h3 className={cn('text-gray-900 font-semibold text-sm', className)}>{children}</h3>
}

export function CardContent({ children, className }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}
