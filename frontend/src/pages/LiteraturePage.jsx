import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { Sparkles, Loader2, BookOpen, GitCompare, RefreshCw } from 'lucide-react'

const PILL = ['bg-slate-100 text-slate-700 border-slate-200','bg-green-100 text-green-700 border-green-200','bg-orange-100 text-orange-700 border-orange-200','bg-teal-100 text-teal-700 border-teal-200']

export default function LiteraturePage() {
  const apiConnected  = useAppStore((s) => s.apiConnected)
  const activeId      = useAppStore((s) => s.activeProjectId)
  const mockSummaries = useAppStore((s) => s.summaries)

  const [summaries, setSummaries] = useState([])
  const [loading, setLoad] = useState(true)
  const [busy, setBusy]    = useState(false)
  const [open, setOpen]    = useState({})
  const [sec, setSec]      = useState('summaries')
  const [comparison, setComparison] = useState('')
  const [comparing, setComparing]   = useState(false)

  const load = async () => {
    if (!apiConnected || typeof activeId !== 'number') { setSummaries(mockSummaries); setLoad(false); return }
    setLoad(true)
    try {
      const data = await api.getSummaries(activeId)
      setSummaries(data.map((s, i) => ({ id: s.id, label: `P${i + 1}`, color: i % 4, title: s.filename, summary: s.summary_text || '' })))
    } catch { setSummaries(mockSummaries) }
    setLoad(false)
  }
  useEffect(() => { load() }, [apiConnected, activeId])

  // load a previously-saved comparison so it persists across page switches
  useEffect(() => {
    if (!apiConnected || typeof activeId !== 'number') { setComparison(''); return }
    api.getComparison(activeId).then((r) => setComparison(r.comparison || '')).catch(() => {})
  }, [apiConnected, activeId])

  // force=false → summarises only papers that don't have one yet (picks up newly
  // uploaded papers). force=true → re-summarises every paper from scratch.
  const summarize = async (force = false) => {
    if (typeof activeId !== 'number') return
    setBusy(true)
    try { await api.runSummarize(activeId, force); await load() }
    catch (e) { alert('Could not summarize: ' + e.message) }
    setBusy(false)
  }

  const compare = async () => {
    if (typeof activeId !== 'number') return
    setComparing(true)
    try { const r = await api.runCompare(activeId); setComparison(r.comparison || '') }
    catch (e) { alert('Could not compare: ' + e.message) }
    setComparing(false)
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader
        breadcrumb={['Home', 'Literature Review']}
        action={
          <div className="flex items-center gap-2">
            {sec === 'summaries' && apiConnected && (
              <>
                {summaries.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => summarize(true)} disabled={busy}
                    title="Re-summarise every paper from scratch">
                    <RefreshCw size={13} /> Regenerate all
                  </Button>
                )}
                <Button size="sm" onClick={() => summarize(false)} disabled={busy}>
                  {busy ? <><Loader2 size={13} className="animate-spin" /> Summarizing…</> : <><Sparkles size={13} /> Summarize (AI)</>}
                </Button>
              </>
            )}
            <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden text-[12px]">
              {[['summaries','Paper Summaries'],['comparison','Comparison View']].map(([k,l]) => (
                <button key={k} onClick={() => setSec(k)}
                  className={cn('px-3.5 py-1.5 font-medium transition-all', sec===k ? 'bg-slate-800 text-white' : 'text-gray-500 hover:bg-gray-50')}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="max-w-4xl mx-auto px-6 py-8">
        {sec === 'summaries' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900">Paper Summaries</h2>
              <p className="text-[13px] text-gray-500 mt-1">AI-generated summaries for each uploaded paper</p>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-20 text-gray-400"><Loader2 size={22} className="animate-spin" /></div>
            ) : summaries.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
                <BookOpen size={26} className="text-slate-300 mx-auto mb-3" />
                <p className="text-[14px] font-semibold text-gray-700">No summaries yet</p>
                <p className="text-[13px] text-gray-500 mt-1 mb-4">Run the AI summarization agent on this project's papers.</p>
                {apiConnected && <Button size="sm" onClick={() => summarize(false)} disabled={busy}>{busy ? <><Loader2 size={13} className="animate-spin" /> Summarizing…</> : <><Sparkles size={13} /> Summarize</>}</Button>}
              </div>
            ) : (
              <div className="space-y-3">
                {summaries.map((s) => (
                  <div key={s.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all">
                    <div className="flex gap-4 p-5">
                      <div className={cn('w-14 h-14 rounded-xl border flex flex-col items-center justify-center text-[11px] font-bold shrink-0', PILL[s.color] || PILL[0])}>
                        {s.label}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-gray-900 mb-2 truncate">{s.title}</p>
                        <p className="text-[13px] text-gray-500 leading-relaxed">
                          {open[s.id] || s.summary.length <= 160 ? s.summary : s.summary.slice(0, 160) + '…'}
                        </p>
                        {s.summary.length > 160 && (
                          <button onClick={() => setOpen((p) => ({ ...p, [s.id]: !p[s.id] }))}
                            className="text-[12px] font-semibold text-slate-700 hover:text-slate-900 mt-2 transition-colors">
                            {open[s.id] ? 'Read Less' : 'Read More'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {sec === 'comparison' && (
          <div>
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Comparison View</h2>
                <p className="text-[13px] text-gray-500 mt-1">AI compares methods, datasets and results across your papers</p>
              </div>
              {apiConnected && (
                <Button size="sm" onClick={compare} disabled={comparing}>
                  {comparing ? <><Loader2 size={13} className="animate-spin" /> Comparing…</> : <><GitCompare size={13} /> {comparison ? 'Regenerate Comparison (AI)' : 'Generate Comparison (AI)'}</>}
                </Button>
              )}
            </div>
            {comparison ? (
              <div className="bg-white border border-gray-200 rounded-xl p-7 shadow-sm overflow-x-auto">
                <div className="prose max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{comparison}</ReactMarkdown></div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
                <GitCompare size={26} className="text-slate-300 mx-auto mb-3" />
                <p className="text-[14px] font-semibold text-gray-700">No comparison yet</p>
                <p className="text-[13px] text-gray-500 mt-1 mb-4">Run the AI comparison agent to compare this project's papers.</p>
                {apiConnected && <Button size="sm" onClick={compare} disabled={comparing}>{comparing ? <><Loader2 size={13} className="animate-spin" /> Comparing…</> : <><GitCompare size={13} /> Generate Comparison</>}</Button>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
