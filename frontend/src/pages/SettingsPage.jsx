import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { api } from '@/lib/api'
import { Brain, Database, KeyRound, Cpu, Cloud, CheckCircle2, AlertCircle } from 'lucide-react'

// Read-only, live view. AI credentials are edited in the sidebar AI switcher
// (ModelSwitch) — the single source of truth for each user's BYOK config.
export default function SettingsPage() {
  const [info, setInfo] = useState(null)
  useEffect(() => { api.llmStatus().then(setInfo).catch(() => setInfo(null)) }, [])

  const isCloud = info && info.provider !== 'ollama'
  const providerLabel = !info ? '—'
    : info.provider === 'ollama' ? 'Ollama (free · local)'
    : info.provider === 'gemini' ? 'Google Gemini'
    : 'Cloud API (OpenAI-compatible)'

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader breadcrumb={['Home', 'Settings']} />
      <div className="max-w-xl mx-auto px-6 py-8 space-y-4">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
          <p className="text-[13px] text-gray-500 mt-1">Configure your K-Era ResearchPilot</p>
        </div>

        {/* AI provider — live, BYOK */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4 pb-4 border-b border-gray-100">
            <div className="w-8 h-8 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center">
              <KeyRound size={14} className="text-slate-600" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-gray-900">AI Provider (your own key)</p>
              <p className="text-[11px] text-gray-400">Bring your own key — you control your usage and cost</p>
            </div>
          </div>

          <div className="space-y-3">
            <Row label="Provider" value={providerLabel} Icon={isCloud ? Cloud : Cpu} />
            <Row label="Model" value={info?.model || '—'} />
            {isCloud && info?.base_url && <Row label="Endpoint" value={info.base_url} />}
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-gray-600">API key</span>
              {info?.provider === 'ollama'
                ? <span className="text-[12px] text-gray-400">Not needed (local)</span>
                : info?.key_set
                  ? <span className="text-[12px] font-medium text-green-600 flex items-center gap-1"><CheckCircle2 size={13} /> Set</span>
                  : <span className="text-[12px] font-medium text-amber-600 flex items-center gap-1"><AlertCircle size={13} /> Not set</span>}
            </div>
          </div>

          <p className="text-[11px] text-gray-400 mt-4 leading-relaxed border-t border-gray-100 pt-3">
            Change your provider, key or model in the <b>AI Model</b> switcher at the bottom of the
            left sidebar. Supported: Gemini, OpenAI, OpenRouter, Groq, or any OpenAI-compatible API —
            plus free local Ollama.
          </p>
        </div>

        {/* Static reference cards */}
        <StaticCard Icon={Brain} title="Model Configuration" desc="LLM and embedding settings"
          rows={[['Embedding Model', 'ChromaDB default'], ['Chunk size', '~1000 chars'], ['Retrieval top-k', '4–6 chunks']]} />
        <StaticCard Icon={Database} title="Database" desc="Storage configuration"
          rows={[['Relational', 'PostgreSQL'], ['Vector store', 'ChromaDB']]} />
      </div>
    </div>
  )
}

function Row({ label, value, Icon }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[12px] font-medium text-gray-600">{label}</span>
      <span className="text-[12px] text-gray-800 flex items-center gap-1.5 min-w-0 truncate">
        {Icon && <Icon size={13} className="text-slate-500 shrink-0" />}
        <span className="truncate">{value}</span>
      </span>
    </div>
  )
}

function StaticCard({ Icon, title, desc, rows }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2.5 mb-4 pb-4 border-b border-gray-100">
        <div className="w-8 h-8 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center">
          <Icon size={14} className="text-slate-600" />
        </div>
        <div>
          <p className="text-[13px] font-semibold text-gray-900">{title}</p>
          <p className="text-[11px] text-gray-400">{desc}</p>
        </div>
      </div>
      <div className="space-y-3">
        {rows.map(([k, v]) => <Row key={k} label={k} value={v} />)}
      </div>
    </div>
  )
}
