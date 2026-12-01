import { cn } from '@/lib/utils'

export function PageHeader({ breadcrumb, action, className, border = true }) {
  return (
    <div className={cn(
      'h-12 flex items-center justify-between px-6 bg-white shrink-0',
      border && 'border-b border-gray-200',
      className,
    )}>
      <div className="flex items-center gap-1.5 text-[13px]">
        {breadcrumb?.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-gray-300">›</span>}
            <span className={cn(i === breadcrumb.length - 1 ? 'text-gray-900 font-semibold' : 'text-gray-400 font-medium')}>
              {crumb}
            </span>
          </span>
        ))}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
