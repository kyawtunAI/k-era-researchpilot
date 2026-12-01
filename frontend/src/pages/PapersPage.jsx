import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatFileSize } from '@/lib/utils'
import { cn } from '@/lib/utils'
import {
  FileText, CheckCircle2, Loader2, AlertCircle,
  FolderOpen, ChevronDown, Search
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const STATUS_CONFIG = {
  uploading:  { label: 'Uploading',  variant: 'muted',   Icon: Loader2,      spin: true  },
  processing: { label: 'Processing', variant: 'warning', Icon: Loader2,      spin: true  },
  processed:  { label: 'Ready',      variant: 'success', Icon: CheckCircle2, spin: false },
  error:      { label: 'Error',      variant: 'error',   Icon: AlertCircle,  spin: false },
}

export default function PapersPage() {
  const sessions      = useAppStore((s) => s.sessions)
  const activeSessionId = useAppStore((s) => s.activeSessionId)
  const setActive     = useAppStore((s) => s.setActiveSession)
  const papers        = useAppStore((s) => s.papers)

  const [selectedSession, setSelectedSession] = useState(activeSessionId || sessions[0]?.id)
  const [showPicker, setShowPicker]           = useState(false)
  const [search, setSearch]                   = useState('')
  const [filter, setFilter]                   = useState('all')
  const navigate = useNavigate()

  const activeSession = sessions.find((s) => s.id === selectedSession)
  const allPapers     = papers[selectedSession] || []
  const filtered      = allPapers.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || p.status === filter
    return matchSearch && matchFilter
  })

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">All Papers</h1>
            <p className="text-slate-500 text-sm mt-0.5">Browse and manage your uploaded research papers.</p>
          </div>
          <Button onClick={() => navigate('/upload')}>
            <FileText size={14} /> Upload More
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-8 space-y-6">

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Session picker */}
          <div className="relative">
            <button
              onClick={() => setShowPicker((v) => !v)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 font-medium hover:border-slate-300 shadow-sm transition-colors"
            >
              <FolderOpen size={13} className="text-slate-500" />
              {activeSession?.title || 'All sessions'}
              <ChevronDown size={12} className="text-slate-400" />
            </button>
            {showPicker && (
              <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-10 py-1.5">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { setSelectedSession(s.id); setActive(s.id); setShowPicker(false) }}
                    className={cn('w-full text-left px-4 py-2.5 text-sm transition-colors',
                      s.id === selectedSession ? 'text-slate-600 bg-slate-50 font-medium' : 'text-slate-600 hover:bg-slate-50')}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search papers…"
              className="pl-9"
            />
          </div>

          {/* Filter pills */}
          <div className="flex gap-1.5">
            {['all', 'processed', 'processing'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition-all',
                  filter === f
                    ? 'bg-slate-600 text-white shadow-sm'
                    : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Summary badges */}
        <div className="flex items-center gap-3">
          {['processed', 'processing', 'uploading'].map((status) => {
            const count = allPapers.filter((p) => p.status === status).length
            const cfg   = STATUS_CONFIG[status]
            return count > 0 ? (
              <Badge key={status} variant={cfg.variant}>
                {count} {cfg.label}
              </Badge>
            ) : null
          })}
          <span className="text-slate-400 text-sm">{allPapers.length} total papers</span>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-20 text-center shadow-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">No papers found</p>
            <p className="text-slate-400 text-sm mt-1">Try a different search or upload some PDFs.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('/upload')}>
              Upload Papers
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((paper) => {
              const cfg = STATUS_CONFIG[paper.status] || STATUS_CONFIG.uploading
              const { Icon, spin } = cfg
              return (
                <div key={paper.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col gap-4">
                  {/* Icon + name */}
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center shrink-0">
                      <FileText size={20} className="text-red-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-800 text-sm font-semibold leading-snug line-clamp-2" title={paper.name}>
                        {paper.name}
                      </p>
                      <p className="text-slate-400 text-xs mt-1">{formatFileSize(paper.size)}</p>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                    {paper.pages && (
                      <span className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">{paper.pages} pages</span>
                    )}
                    {paper.year && (
                      <span className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5">{paper.year}</span>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    {paper.authors
                      ? <span className="text-slate-400 text-xs truncate flex-1 mr-2">{paper.authors}</span>
                      : <span />
                    }
                    <Badge variant={cfg.variant}>
                      <Icon size={10} className={cn(spin && 'animate-spin')} />
                      {cfg.label}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
