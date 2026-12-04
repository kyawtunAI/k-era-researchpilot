import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Cpu, Cloud, Loader2, Check, ChevronDown, Sparkles, KeyRound } from 'lucide-react'
import { cn } from '@/lib/utils'

// Cloud services the user can bring their OWN key for. "openai" = the universal
// OpenAI-compatible protocol, so OpenAI / OpenRouter / Groq / … all work.
const PRESETS = {
  gemini:     { label: 'Google Gemini',            provider: 'gemini', base_url: '',                               model: 'gemini-2.0-flash',                  keyHint: 'aistudio.google.com/apikey',   editableUrl: false },
  openai:     { label: 'OpenAI',                   provider: 'openai', base_url: 'https://api.openai.com/v1',       model: 'gpt-4o-mini',                       keyHint: 'platform.openai.com/api-keys', editableUrl: false },
  openrouter: { label: 'OpenRouter (many models)', provider: 'openai', base_url: 'https://openrouter.ai/api/v1',    model: 'meta-llama/llama-3.1-8b-instruct',  keyHint: 'openrouter.ai/keys',           editableUrl: false },
  groq:       { label: 'Groq (fast, free tier)',   provider: 'openai', base_url: 'https://api.groq.com/openai/v1',  model: 'openai/gpt-oss-20b',                keyHint: 'console.groq.com/keys',        editableUrl: false },
  custom:     { label: 'Custom (OpenAI-compatible)', provider: 'openai', base_url: '',                              model: '',                                  keyHint: '',                             editableUrl: true },
}

function presetFromInfo(info) {
  if (info?.provider === 'gemini') return 'gemini'
  if (info?.provider === 'openai') {
    const hit = Object.entries(PRESETS).find(([k, p]) => k !== 'custom' && p.base_url === info.base_url)
    return hit ? hit[0] : 'custom'
  }
  return 'gemini'
}

// Model switcher — free local Ollama OR the user's own cloud API key (BYOK).
export function ModelSwitch() {
  const apiConnected = useAppStore((s) => s.apiConnected)
  const [info, setInfo]     = useState(null)   // { provider, model, base_url, key_set, ollama_model, local_enabled }
  const [models, setModels] = useState(null)   // { installed, current, recommended }
  const [busy, setBusy]     = useState(false)
  const [cloudOpen, setCloudOpen]   = useState(false)
  const [modelsOpen, setModelsOpen] = useState(false)
  const [pulling, setPulling] = useState({})

  // cloud modal form state
  const [preset, setPreset] = useState('gemini')
  const [key, setKey]       = useState('')
  const [model, setModel]   = useState('')
  const [baseUrl, setBaseUrl] = useState('')

  const installModel = async (name) => {
    setPulling((p) => ({ ...p, [name]: { percent: 0, status: 'starting' } }))
    try { await api.pullModel(name) } catch (e) { alert('Could not start download: ' + e.message); setPulling((p) => { const n = { ...p }; delete n[name]; return n }); return }
    const poll = setInterval(async () => {
      try {
        const s = await api.pullStatus(name)
        setPulling((p) => ({ ...p, [name]: { percent: s.percent || 0, status: s.status } }))
        if (s.status === 'success') { clearInterval(poll); setPulling((p) => { const n = { ...p }; delete n[name]; return n }); api.llmModels().then(setModels) }
        if (s.status === 'error') { clearInterval(poll); alert('Download failed: ' + (s.error || 'unknown')); setPulling((p) => { const n = { ...p }; delete n[name]; return n }) }
      } catch {}
    }, 2000)
  }

  const refresh = () => {
    api.llmStatus().then(setInfo).catch(() => setInfo(null))
    api.llmModels().then(setModels).catch(() => setModels(null))
  }
  useEffect(() => { if (apiConnected) refresh() }, [apiConnected])

  if (!apiConnected || !info) return null
  const provider = info.provider
  const localEnabled = info.local_enabled !== false
  const isCloud = provider === 'gemini' || provider === 'openai'

  const apply = async (body) => {
    setBusy(true)
    try {
      const res = await api.setLlm(body)
      setInfo(res); setCloudOpen(false); setKey('')
      api.llmModels().then(setModels).catch(() => {})
    } catch (e) {
      alert('Could not update AI settings: ' + e.message)
    }
    setBusy(false)
  }

  // Switch back to the app's shared default key (clears the user's own key).
  const useDefault = () => apply({ provider: 'openai', api_key: '', base_url: '', model: '' })

  const openCloud = () => {
    const pk = presetFromInfo(info)
    setPreset(pk)
    const pr = PRESETS[pk]
    setBaseUrl(isCloud ? (info.base_url || pr.base_url) : pr.base_url)
    setModel(isCloud ? (info.model || pr.model) : pr.model)
    setKey('')  // never prefill the secret; blank = keep existing
    setCloudOpen(true)
  }

  const onPreset = (pk) => {
    setPreset(pk)
    const pr = PRESETS[pk]
    setBaseUrl(pr.base_url)
    setModel(pr.model)
  }

  const saveCloud = () => {
    const pr = PRESETS[preset]
    const body = { provider: pr.provider, model: model.trim() || pr.model }
    if (pr.provider === 'openai') body.base_url = baseUrl.trim() || pr.base_url
    if (key.trim()) body.api_key = key.trim()      // blank = keep the saved key
    apply(body)
  }

  const cloudLabel = () => {
    if (provider === 'gemini') return 'Gemini'
    if (provider === 'openai') {
      const pk = presetFromInfo(info)
      return PRESETS[pk]?.label?.split(' ')[0] || 'Cloud API'
    }
    return 'Cloud API'
  }

  // min-w-0 on the button is required: a flex item defaults to min-width:auto and
  // would refuse to shrink below its text, pushing content past the container.
  const Opt = ({ id, label, sub, Icon, onClick }) => {
    const active = id === 'cloud' ? isCloud : provider === id
    return (
      <button onClick={onClick} disabled={busy} title={`${label} — ${sub}`}
        className={cn('flex-1 min-w-0 flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left transition-all',
          active ? 'bg-white shadow-sm border border-gray-200' : 'hover:bg-white/60 border border-transparent')}>
        <Icon size={14} className={cn('shrink-0', active ? 'text-slate-800' : 'text-gray-400')} />
        <div className="leading-tight min-w-0 flex-1">
          <p className={cn('text-[12px] font-semibold truncate', active ? 'text-gray-900' : 'text-gray-500')}>{label}</p>
          <p className="text-[10px] text-gray-400 truncate">{sub}</p>
        </div>
      </button>
    )
  }

  const installedRaw = models?.installed || []
  const installed = info.ollama_model && !installedRaw.includes(info.ollama_model)
    ? [info.ollama_model, ...installedRaw] : installedRaw
  const notInstalled = (models?.recommended || []).filter((r) => !installedRaw.includes(r.name))

  return (
    <div className="px-3 pb-2">
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-1 mb-1.5 flex items-center gap-1.5">
        AI Model {busy && <Loader2 size={10} className="animate-spin" />}
      </p>
      {localEnabled && (
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-hidden mb-1.5">
          <Opt id="ollama" label="Ollama" sub="Free · local" Icon={Cpu} onClick={() => apply({ provider: 'ollama' })} />
        </div>
      )}

      {/* Two clear choices: the app's free default, or bring-your-own-key. */}
      <div className="space-y-1.5">
        {/* 1. Free default — uses the app's key, no setup needed */}
        <button onClick={useDefault} disabled={busy} title="Use the app's free default model"
          className={cn('w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left border transition-colors',
            isCloud && !info.own_key ? 'bg-slate-50 border-slate-300' : 'bg-white border-gray-200 hover:border-slate-300')}>
          <Sparkles size={14} className={cn('shrink-0', isCloud && !info.own_key ? 'text-slate-800' : 'text-gray-400')} />
          <div className="leading-tight min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-gray-900 truncate">openai/gpt-oss-20b</p>
            <p className="text-[10px] text-gray-400 truncate">Free default · no key needed</p>
          </div>
          {isCloud && !info.own_key && <Check size={13} className="text-green-600 shrink-0" />}
        </button>

        {/* 2. Bring your own API key (BYOK) */}
        <button onClick={openCloud} disabled={busy} title="Use your own API key"
          className={cn('w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left border transition-colors',
            isCloud && info.own_key ? 'bg-slate-50 border-slate-300' : 'bg-white border-gray-200 hover:border-slate-300')}>
          <KeyRound size={14} className={cn('shrink-0', isCloud && info.own_key ? 'text-green-600' : 'text-gray-400')} />
          <div className="leading-tight min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-gray-900 truncate">Add your own API key</p>
            <p className="text-[10px] text-gray-400 truncate">{isCloud && info.own_key ? `${info.model} · your key` : 'Bring your own key (BYOK)'}</p>
          </div>
          {isCloud && info.own_key && <Check size={13} className="text-green-600 shrink-0" />}
        </button>
      </div>

      {/* Local model picker (only for Ollama) */}
      {provider === 'ollama' && (
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="relative flex-1">
            <select
              value={info.ollama_model}
              onChange={(e) => apply({ provider: 'ollama', model: e.target.value })}
              disabled={busy || installed.length === 0}
              className="w-full appearance-none text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg pl-2.5 pr-7 py-1.5 focus:outline-none focus:border-slate-400 disabled:opacity-60 truncate">
              {installed.length === 0 && <option>{info.ollama_model} (offline?)</option>}
              {installed.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <button onClick={() => setModelsOpen(true)} title="Browse better models"
            className="shrink-0 p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-slate-700 hover:border-slate-300 bg-white transition-colors">
            <Sparkles size={13} />
          </button>
        </div>
      )}

      {/* Cloud (BYOK) modal */}
      <Modal open={cloudOpen} onClose={() => setCloudOpen(false)} title="Connect your AI (bring your own key)" maxW="max-w-md">
        <p className="text-[12px] text-gray-500 mb-3 leading-relaxed">
          Use your <b>own API key</b> from any provider — you control your usage and cost. Pick a service, paste your key, choose a model.
        </p>

        <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Service</label>
        <div className="relative mt-1 mb-3">
          <select value={preset} onChange={(e) => onPreset(e.target.value)}
            className="w-full appearance-none text-[13px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-slate-400">
            {Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        {PRESETS[preset].editableUrl && (
          <div className="mb-3">
            <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">API Base URL</label>
            <Input className="mt-1" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-endpoint/v1" />
          </div>
        )}

        <div className="mb-3">
          <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Model</label>
          <Input className="mt-1" value={model} onChange={(e) => setModel(e.target.value)}
            placeholder={PRESETS[preset].model || 'model name'} />
        </div>

        <div className="mb-2">
          <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">API Key</label>
          <Input autoFocus type="password" className="mt-1" value={key} onChange={(e) => setKey(e.target.value)}
            placeholder={info.key_set && presetFromInfo(info) === preset ? '•••••• (leave blank to keep)' : 'Paste your key'}
            onKeyDown={(e) => e.key === 'Enter' && saveCloud()} />
          {PRESETS[preset].keyHint && (
            <p className="text-[11px] text-gray-400 mt-1">Get a key at <span className="font-medium text-slate-600">{PRESETS[preset].keyHint}</span></p>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" size="sm" onClick={() => setCloudOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={saveCloud} disabled={busy || (!key.trim() && !(info.key_set && presetFromInfo(info) === preset))}>
            {busy ? <><Loader2 size={13} className="animate-spin" /> Saving…</> : 'Save & Use'}
          </Button>
        </div>
      </Modal>

      {/* Recommended local models modal */}
      <Modal open={modelsOpen} onClose={() => setModelsOpen(false)} title="Choose a Local Model" maxW="max-w-md">
        <p className="text-[12px] text-gray-500 mb-3 leading-relaxed">
          Higher-quality models give better answers (but need more RAM and run slower). Pick an installed one, or install a new one.
        </p>
        <div className="space-y-1.5 max-h-[320px] overflow-y-auto">
          {(models?.recommended || []).map((r) => {
            const have = installedRaw.includes(r.name)
            const active = info.ollama_model === r.name
            const pull = pulling[r.name]
            return (
              <div key={r.name} className={cn('flex items-center gap-3 p-2.5 rounded-lg border', active ? 'border-slate-300 bg-slate-50' : 'border-gray-200')}>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-gray-900">{r.label} <span className="font-normal text-gray-400">· {r.name}</span></p>
                  <p className="text-[11px] text-gray-500">{r.note}</p>
                  {pull && (
                    <div className="mt-1.5">
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-700 transition-all" style={{ width: `${pull.percent}%` }} />
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">{pull.status} · {pull.percent}%</p>
                    </div>
                  )}
                </div>
                {have
                  ? (active
                      ? <span className="text-[11px] font-semibold text-green-600 shrink-0 flex items-center gap-1"><Check size={12} /> Active</span>
                      : <Button size="xs" onClick={() => { apply({ provider: 'ollama', model: r.name }); setModelsOpen(false) }}>Use</Button>)
                  : (pull
                      ? <Loader2 size={14} className="animate-spin text-slate-500 shrink-0" />
                      : <Button size="xs" variant="secondary" onClick={() => installModel(r.name)}>Install</Button>)
                }
              </div>
            )
          })}
        </div>
        {notInstalled.length > 0 && (
          <p className="text-[11px] text-gray-400 mt-3">Click <b>Install</b> to download a model (a few GB — takes a few minutes). Bigger models give better answers but run slower.</p>
        )}
        <div className="flex justify-end mt-4">
          <Button variant="secondary" size="sm" onClick={() => setModelsOpen(false)}>Close</Button>
        </div>
      </Modal>
    </div>
  )
}
