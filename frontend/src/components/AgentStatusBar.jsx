import { useAppStore } from '@/store/useAppStore'
import { Brain, Search, FileText, GitCompare, Lightbulb, FileOutput, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const AGENTS = [
  { key: 'retrieval',     label: 'Retrieval',     Icon: Search,     color: 'text-slate-600',   bg: 'bg-slate-50',   border: 'border-slate-200',   dot: 'bg-slate-500' },
  { key: 'summarization', label: 'Summarize',     Icon: FileText,   color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200',   dot: 'bg-teal-500' },
  { key: 'comparison',    label: 'Compare',       Icon: GitCompare, color: 'text-slate-600',  bg: 'bg-slate-50',  border: 'border-slate-200',  dot: 'bg-slate-500' },
  { key: 'gap',           label: 'Gap Detection', Icon: Lightbulb,  color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', dot: 'bg-purple-500' },
  { key: 'report',        label: 'Report Gen',    Icon: FileOutput, color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200',  dot: 'bg-green-500' },
]

export function AgentStatusBar() {
  const agentStatus = useAppStore((s) => s.agentStatus)
  if (!agentStatus) return null

  const currentIdx = AGENTS.findIndex((a) => a.key === agentStatus.agent)

  return (
    <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
      <div className="flex items-center gap-2 mb-3">
        <Brain size={13} className="text-slate-500 animate-pulse" />
        <span className="text-xs text-slate-500 font-medium">{agentStatus.label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {AGENTS.map((agent, idx) => {
          const done = idx < currentIdx
          const active = idx === currentIdx
          const { Icon } = agent
          return (
            <div key={agent.key} className="flex items-center gap-1.5">
              <div className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all duration-300',
                active  && `${agent.bg} ${agent.border} ${agent.color}`,
                done    && 'bg-emerald-50 border-emerald-200 text-emerald-600',
                !active && !done && 'bg-white border-slate-200 text-slate-300',
              )}>
                {done
                  ? <CheckCircle2 size={11} />
                  : <Icon size={11} className={active ? 'animate-pulse' : ''} />
                }
                <span className="hidden sm:inline">{agent.label}</span>
              </div>
              {idx < AGENTS.length - 1 && (
                <div className={cn('w-3 h-px', done ? 'bg-emerald-300' : 'bg-slate-200')} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
