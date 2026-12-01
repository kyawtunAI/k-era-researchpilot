import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { Download, Zap, Loader2, CheckCircle2, Brain, Search, FileText, GitCompare, Lightbulb, FileOutput } from 'lucide-react'

const AGENTS = [
  { key: 'retrieval',     Icon: Search,     label: 'Retrieval Agent' },
  { key: 'summarization', Icon: FileText,   label: 'Summarization Agent' },
  { key: 'comparison',    Icon: GitCompare, label: 'Comparison Agent' },
  { key: 'gap',           Icon: Lightbulb,  label: 'Gap Detection Agent' },
  { key: 'report',        Icon: FileOutput, label: 'Report Agent' },
]
const INCLUDES = ['Summary of All Papers','Comparative Analysis','Identified Research Gaps','Future Research Directions']

export default function ReportsPage() {
  const apiConnected = useAppStore((s) => s.apiConnected)
  const activeId     = useAppStore((s) => s.activeProjectId)
  const projects     = useAppStore((s) => s.projects)
  const projectName  = projects.find((p) => p.id === activeId)?.name || 'Your Project'

  const [content, setContent] = useState('')
  const [generating, setGen]  = useState(false)

  // Load the saved report for the ACTIVE project. Always reset first, so a project
  // with no report (e.g. cleared after a new upload) never shows a stale one.
  useEffect(() => {
    setContent('')
    if (!apiConnected || typeof activeId !== 'number') return
    let cancelled = false
    ;(async () => {
      try {
        const r = await api.getReport(activeId)
        if (!cancelled) setContent(r.content || '')
      } catch { /* leave empty */ }
    })()
    return () => { cancelled = true }
  }, [apiConnected, activeId])

  const ready = !!content

  const generate = async () => {
    if (typeof activeId !== 'number') { alert('Open a project with uploaded papers first.'); return }
    setGen(true)
    try { const r = await api.runReport(activeId); setContent(r.content || '') }
    catch (e) { alert('Could not generate report: ' + e.message) }
    setGen(false)
  }

  // Download as PDF: open the rendered report in a print window → "Save as PDF".
  const download = () => {
    const el = document.getElementById('report-content')
    const html = el ? el.innerHTML : `<pre>${content}</pre>`
    const w = window.open('', '_blank')
    if (!w) { alert('Please allow pop-ups to download the PDF.'); return }
    w.document.write(`<!doctype html><html><head><title>${projectName} — Literature Review</title>
      <style>
        body{font-family:Georgia,'Times New Roman',serif;max-width:820px;margin:48px auto;padding:0 28px;line-height:1.65;color:#1a1a1a}
        h1{font-size:24px;margin:0 0 8px} h2{font-size:18px;margin:26px 0 8px;border-bottom:1px solid #e5e5e5;padding-bottom:4px}
        h3{font-size:15px;margin:18px 0 6px} p,li{font-size:13.5px} ul,ol{padding-left:22px}
        table{border-collapse:collapse;width:100%;margin:14px 0;font-size:12.5px}
        th,td{border:1px solid #ccc;padding:6px 10px;text-align:left} th{background:#f5f5f5}
        code{background:#f4f4f4;padding:1px 5px;border-radius:3px;font-size:12px}
        @media print{ body{margin:0} }
      </style></head><body><h1>${projectName}</h1>${html}
      <script>window.onload=function(){window.print()}<\/script></body></html>`)
    w.document.close()
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader breadcrumb={['Home', 'Reports']} />

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Literature Review Report</h2>
          <p className="text-[14px] text-gray-500">AI-powered comprehensive analysis of your research papers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Report card */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="h-36 bg-gradient-to-br from-slate-50 to-teal-50 border-b border-gray-200 flex items-center justify-center m-4 rounded-xl">
              <div className="text-center">
                <div className="w-10 h-12 bg-white border-2 border-gray-200 rounded-lg flex items-end justify-center pb-1.5 shadow-sm mx-auto mb-2">
                  <span className="text-[9px] font-black text-red-500 tracking-wider">DOC</span>
                </div>
                <p className="text-[12px] font-bold text-slate-700">Literature Review Report</p>
                <p className="text-[11px] text-slate-500/70 mt-0.5 px-3 truncate">{projectName}</p>
                {ready && <p className="text-[10px] text-gray-400 mt-0.5">Generated {new Date().toLocaleDateString()}</p>}
              </div>
            </div>
            <div className="px-5 pb-5">
              <p className="text-[12px] font-semibold text-gray-600 mb-3 uppercase tracking-wider">Report Includes</p>
              <ul className="space-y-2 mb-5">
                {INCLUDES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[13px] text-gray-600">
                    <CheckCircle2 size={14} className="text-green-500 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Button size="md" className="flex-1 justify-center" onClick={generate} disabled={generating}>
                  {generating ? <><Loader2 size={14} className="animate-spin" /> Generating…</> : <><Zap size={14} /> {ready ? 'Regenerate' : 'Generate Report'}</>}
                </Button>
                {ready && <Button size="md" variant="secondary" onClick={download}><Download size={14} /> Download PDF</Button>}
              </div>
              {!apiConnected && <p className="text-[11px] text-amber-600 mt-2">⚠️ Backend offline — start it to generate a real report.</p>}
            </div>
          </div>

          {/* Agent pipeline */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center"><Brain size={14} className="text-white" /></div>
              <div>
                <p className="text-[13px] font-semibold text-gray-900">Multi-Agent Pipeline</p>
                <p className="text-[11px] text-gray-400">5 specialized agents (LangGraph)</p>
              </div>
            </div>
            <div className="space-y-2">
              {AGENTS.map((agent) => {
                const { Icon } = agent
                const done = ready && !generating
                return (
                  <div key={agent.key} className={cn('flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-all',
                    done ? 'bg-green-50 border-green-200' : generating ? 'bg-slate-50 border-slate-200' : 'bg-gray-50 border-gray-200')}>
                    <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0', done ? 'bg-green-100' : 'bg-white border border-gray-200')}>
                      {done ? <CheckCircle2 size={14} className="text-green-600" /> : <Icon size={14} className={generating ? 'text-slate-600' : 'text-gray-300'} />}
                    </div>
                    <p className={cn('flex-1 text-[13px] font-semibold', done ? 'text-green-700' : generating ? 'text-slate-700' : 'text-gray-400')}>{agent.label}</p>
                    {done && <span className="text-[11px] text-green-600 font-semibold">Done</span>}
                    {generating && <Loader2 size={13} className="animate-spin text-slate-500 shrink-0" />}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Rendered report */}
        {ready && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl p-7 shadow-sm">
            <div id="report-content" className="prose max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>
          </div>
        )}
      </div>
    </div>
  )
}
