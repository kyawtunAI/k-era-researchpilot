import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { Sparkles, Loader2, Lightbulb } from 'lucide-react'

const NUM_COLORS = ['bg-slate-700','bg-slate-600','bg-slate-700','bg-teal-600','bg-slate-600']

// map a backend gap (description) to the display shape (desc)
const mapGap = (g) => ({ id: g.id, title: g.title, desc: g.description, confidence: g.confidence })

export default function GapsPage() {
  const apiConnected = useAppStore((s) => s.apiConnected)
  const activeId     = useAppStore((s) => s.activeProjectId)
  const mockGaps     = useAppStore((s) => s.gaps)

  const [gaps, setGaps]     = useState([])
  const [loading, setLoad]  = useState(true)
  const [busy, setBusy]     = useState(false)

  const load = async () => {
    if (!apiConnected || typeof activeId !== 'number') { setGaps(mockGaps); setLoad(false); return }
    setLoad(true)
    try { setGaps((await api.getGaps(activeId)).map(mapGap)) }
    catch { setGaps(mockGaps) }
    setLoad(false)
  }
  useEffect(() => { load() }, [apiConnected, activeId])

  // Always re-runs (force) over the project's CURRENT papers, so newly uploaded
  // papers are always included — not just the first run.
  const detect = async () => {
    if (typeof activeId !== 'number') return
    setBusy(true)
    try { const r = await api.runGaps(activeId, true); setGaps((r.gaps || []).map((g, i) => ({ id: i + 1, title: g.title, desc: g.description, confidence: g.confidence }))) }
    catch (e) { alert('Could not detect gaps: ' + e.message) }
    setBusy(false)
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader
        breadcrumb={['Home', 'Research Gaps']}
        action={apiConnected && (
          <Button size="sm" onClick={detect} disabled={busy}>
            {busy ? <><Loader2 size={13} className="animate-spin" /> Detecting…</> : <><Sparkles size={13} /> {gaps.length ? 'Re-detect Gaps (AI)' : 'Detect Gaps (AI)'}</>}
          </Button>
        )}
      />

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Research Gaps</h2>
          <p className="text-[13px] text-gray-500 mt-1">Potential research gaps detected across your uploaded papers</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-400"><Loader2 size={22} className="animate-spin" /></div>
        ) : gaps.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <Lightbulb size={26} className="text-slate-300 mx-auto mb-3" />
            <p className="text-[14px] font-semibold text-gray-700">No research gaps yet</p>
            <p className="text-[13px] text-gray-500 mt-1 mb-4">Run the AI gap-detection agent on this project's papers.</p>
            {apiConnected && <Button size="sm" onClick={detect} disabled={busy}>{busy ? <><Loader2 size={13} className="animate-spin" /> Detecting…</> : <><Sparkles size={13} /> Detect Gaps</>}</Button>}
          </div>
        ) : (
          <div className="space-y-3">
            {gaps.map((gap, i) => (
              <div key={gap.id ?? i} className="bg-white border border-gray-200 rounded-xl p-5 flex gap-4 hover:border-gray-300 hover:shadow-sm transition-all">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white text-[11px] font-bold shrink-0', NUM_COLORS[i % NUM_COLORS.length])}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <p className="text-[14px] font-semibold text-gray-900">{gap.title}</p>
                    <div className={cn(
                      'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0',
                      gap.confidence === 'High'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-yellow-50 text-yellow-700 border border-yellow-200',
                    )}>
                      <span className={cn('w-1.5 h-1.5 rounded-full', gap.confidence === 'High' ? 'bg-green-500' : 'bg-yellow-500')} />
                      {gap.confidence || 'Medium'}
                    </div>
                  </div>
                  {gap.desc && (
                    <div className="prose prose-sm max-w-none text-[13px] text-gray-500 leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{gap.desc}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
