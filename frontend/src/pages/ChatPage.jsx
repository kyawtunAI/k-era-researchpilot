import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Send, Bot, User, Lightbulb, BarChart3, GitCompare, BookOpen,
  Brain, Upload, FolderOpen, Trash2, Loader2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { create } from 'zustand'

/* ── chat store — one conversation PER PROJECT, persisted in the database ──
   History is loaded from /chat/history so it survives logout and page reloads. */
const useChatStore = create((set, get) => ({
  messages: [],
  projectId: null,
  loading: false,
  agentStatus: null,

  // Load this project's saved conversation from the backend.
  load: async (projectId) => {
    if (typeof projectId !== 'number') { set({ messages: [], projectId: null }); return }
    set({ loading: true, projectId, messages: [] })
    try {
      const rows = await api.chatHistory(projectId)
      // ignore a late response if the user already switched project
      if (get().projectId !== projectId) return
      set({ messages: rows.map((m) => ({ id: `m-${m.id}`, role: m.role, content: m.content, ts: m.created_at })), loading: false })
    } catch {
      if (get().projectId === projectId) set({ messages: [], loading: false })
    }
  },

  send: async (content) => {
    const { projectId, agentStatus } = get()
    if (agentStatus || typeof projectId !== 'number') return
    const userMsg = { id: `m-${Date.now()}`, role: 'user', content, ts: new Date().toISOString() }
    set((st) => ({
      messages: [...st.messages, userMsg],
      agentStatus: { key: 'Retrieval', label: 'Searching your papers and generating an answer…', step: 1, total: 5 },
    }))
    const push = (text) => set((st) => ({
      messages: [...st.messages, { id: `m-${Date.now()}-a`, role: 'assistant', content: text, ts: new Date().toISOString() }],
      agentStatus: null,
    }))
    try {
      const r = await api.chat(projectId, content)   // backend saves both messages
      const note = r.sources?.length ? `\n\n*Answer grounded in ${r.sources.length} retrieved chunks from your papers.*` : ''
      push((r.answer || 'No answer returned.') + note)
    } catch (e) {
      push(`⚠️ ${e.message}${e.message?.toLowerCase().includes('ollama') ? '\n\nMake sure Ollama is running (or switch to a cloud provider in the sidebar).' : ''}`)
    }
  },

  clear: async () => {
    const { projectId } = get()
    if (typeof projectId !== 'number') return
    try { await api.clearChat(projectId); set({ messages: [] }) }
    catch (e) { alert('Could not clear chat: ' + e.message) }
  },
}))

const AGENTS = [
  { key: 'Retrieval',     label: 'Retrieval Agent — searching vector store…' },
  { key: 'Summarization', label: 'Summarization Agent — extracting key content…' },
  { key: 'Comparison',    label: 'Comparison Agent — cross-referencing papers…' },
  { key: 'Gap Detection', label: 'Gap Detection Agent — identifying gaps…' },
  { key: 'Report',        label: 'Report Agent — composing final answer…' },
]

const SUGGESTIONS = [
  { label: 'Summarize methodologies', Icon: BookOpen,   q: 'Summarize the key methodologies used across all uploaded papers.' },
  { label: 'Compare results',         Icon: BarChart3,  q: 'Compare the results and performance metrics in each paper.' },
  { label: 'Find research gaps',      Icon: Lightbulb,  q: 'What are the main research gaps across these papers?' },
  { label: 'Compare approaches',      Icon: GitCompare, q: 'Compare the methodological approaches and highlight differences.' },
]

const AGENT_STYLE = {
  'Retrieval':     'text-slate-600 bg-slate-50 border-slate-200',
  'Summarization': 'text-teal-600 bg-teal-50 border-teal-200',
  'Comparison':    'text-slate-600 bg-slate-50 border-slate-200',
  'Gap Detection': 'text-slate-600 bg-slate-50 border-slate-200',
  'Report':        'text-green-600 bg-green-50 border-green-200',
}

export default function ChatPage() {
  const projects        = useAppStore((s) => s.projects)
  const activeProjectId = useAppStore((s) => s.activeProjectId)
  const setActiveProject = useAppStore((s) => s.setActiveProject)
  const apiConnected    = useAppStore((s) => s.apiConnected)

  const messages    = useChatStore((s) => s.messages)
  const loading     = useChatStore((s) => s.loading)
  const agentStatus = useChatStore((s) => s.agentStatus)
  const load        = useChatStore((s) => s.load)
  const send        = useChatStore((s) => s.send)
  const clear       = useChatStore((s) => s.clear)

  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const textRef   = useRef(null)
  const navigate  = useNavigate()

  // Entering a project (or switching) loads THAT project's saved conversation.
  useEffect(() => {
    if (apiConnected) load(activeProjectId)
  }, [apiConnected, activeProjectId, load])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, agentStatus])

  const activeProject = projects.find((p) => p.id === activeProjectId)
  const canChat = apiConnected && typeof activeProjectId === 'number'

  const handleSend = () => {
    const t = input.trim()
    if (!t || agentStatus || !canChat) return
    setInput(''); send(t)
  }

  return (
    <div className="flex h-screen bg-[#f7f8fa] overflow-hidden">

      {/* Projects panel — each project has its own saved conversation */}
      <div className="w-[200px] shrink-0 border-r border-gray-200 bg-white flex flex-col">
        <div className="h-12 border-b border-gray-100 flex items-center px-3">
          <span className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Projects</span>
        </div>
        <div className="flex-1 overflow-y-auto py-2 px-2">
          {projects.length === 0 ? (
            <p className="text-[11px] text-gray-400 px-3 py-4 leading-relaxed">No projects yet. Create one to start chatting.</p>
          ) : projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveProject(p.id)}
              className={cn(
                'w-full text-left px-3 py-2.5 rounded-lg mb-0.5 transition-all',
                p.id === activeProjectId ? 'bg-slate-50 border border-slate-200' : 'hover:bg-gray-100 border border-transparent',
              )}
            >
              <p className={cn('text-[12px] font-medium truncate leading-tight', p.id === activeProjectId ? 'text-slate-800' : 'text-gray-700')}>{p.name}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{p.paperCount ?? p.papers ?? 0} papers</p>
            </button>
          ))}
        </div>
        <div className="px-2 py-3 border-t border-gray-100">
          <button
            onClick={() => navigate('/projects')}
            className="w-full flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-gray-200 text-[12px] text-gray-400 hover:border-slate-300 hover:text-slate-600 hover:bg-slate-50/50 transition-all"
          >
            <FolderOpen size={12} /> Manage Projects
          </button>
        </div>
      </div>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <div className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-5 shrink-0">
          <div className="flex items-center gap-2 text-[13px] min-w-0">
            <span className="text-gray-400">Home</span>
            <span className="text-gray-300">›</span>
            <span className="font-semibold text-gray-800 truncate">{activeProject?.name || 'Research Chat'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {messages.length > 0 && (
              <Button variant="outline" size="sm" onClick={clear} title="Clear this project's chat history">
                <Trash2 size={12} /> Clear
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate('/upload')}>
              <Upload size={12} /> Attach PDF
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-400"><Loader2 size={22} className="animate-spin" /></div>
          ) : !canChat ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
              <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center">
                <FolderOpen size={22} className="text-slate-500" />
              </div>
              <div>
                <p className="text-[18px] font-bold text-gray-900 mb-1.5">Select a project</p>
                <p className="text-[13px] text-gray-400 max-w-sm leading-relaxed">
                  Pick a project on the left to see its chat history and ask questions about its papers.
                </p>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
              <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center">
                <Bot size={22} className="text-slate-500" />
              </div>
              <div>
                <p className="text-[18px] font-bold text-gray-900 mb-1.5">Research Chat</p>
                <p className="text-[13px] text-gray-400 max-w-sm leading-relaxed">Ask questions about the papers in <b>{activeProject?.name}</b>. The multi-agent pipeline handles retrieval, analysis, and synthesis.</p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                {SUGGESTIONS.map(({ label, Icon, q }) => (
                  <button
                    key={label}
                    onClick={() => send(q)}
                    className="flex items-start gap-2.5 p-3.5 bg-white border border-gray-200 rounded-xl text-left hover:border-slate-300 hover:shadow-sm hover:bg-slate-50/30 transition-all group"
                  >
                    <Icon size={13} className="text-gray-400 mt-0.5 shrink-0 group-hover:text-slate-500" />
                    <span className="text-[12px] font-medium text-gray-600 group-hover:text-gray-900">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto px-5 py-6 space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={cn('flex gap-3 animate-slide-up', msg.role === 'user' ? 'justify-end' : '')}>
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-lg bg-slate-500 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Bot size={13} className="text-white" />
                    </div>
                  )}
                  <div className={cn('flex flex-col gap-1', msg.role === 'user' ? 'items-end' : 'items-start', 'max-w-[80%]')}>
                    {msg.role === 'assistant' && (
                      <p className="text-[11px] font-semibold text-gray-400 mb-0.5">K-Era ResearchPilot</p>
                    )}
                    <div className={cn(
                      'rounded-2xl px-4 py-3 text-[13px]',
                      msg.role === 'user'
                        ? 'bg-gray-900 text-white rounded-tr-sm'
                        : 'bg-white border border-gray-200 text-gray-700 rounded-tl-sm shadow-sm',
                    )}>
                      {msg.role === 'assistant'
                        ? <div className="prose max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown></div>
                        : msg.content
                      }
                    </div>
                    {msg.ts && <span className="text-[10px] text-gray-300 px-1">{formatDate(msg.ts)}</span>}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-lg bg-gray-200 flex items-center justify-center shrink-0 mt-0.5">
                      <User size={13} className="text-gray-500" />
                    </div>
                  )}
                </div>
              ))}

              {agentStatus && (
                <div className="flex gap-3 animate-slide-up">
                  <div className="w-7 h-7 rounded-lg bg-slate-500 flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={13} className="text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <div className={cn('inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded-md border mb-2', AGENT_STYLE[agentStatus.key] || 'text-gray-500 bg-gray-50 border-gray-200')}>
                      {agentStatus.key} · {agentStatus.step}/{agentStatus.total}
                    </div>
                    <p className="text-[12px] text-gray-500">{agentStatus.label}</p>
                    <div className="flex gap-1 mt-2.5">
                      {[0,1,2].map((i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-400 dot-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Agent progress */}
        {agentStatus && (
          <div className="bg-white border-t border-gray-200 px-5 py-2 flex items-center gap-2 shrink-0">
            <Brain size={11} className="text-slate-500 animate-pulse shrink-0" />
            <div className="flex items-center gap-1 overflow-x-auto">
              {AGENTS.map((a, i) => {
                const done   = i < agentStatus.step - 1
                const active = i === agentStatus.step - 1
                return (
                  <div key={a.key} className="flex items-center gap-1 shrink-0">
                    <span className={cn('text-[11px] font-medium px-1.5 py-0.5 rounded',
                      done   && 'text-green-600',
                      active && 'text-slate-700 bg-slate-50',
                      !done && !active && 'text-gray-300',
                    )}>{a.key}</span>
                    {i < AGENTS.length - 1 && <span className={cn('text-[11px]', done ? 'text-green-300' : 'text-gray-200')}>›</span>}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="bg-white border-t border-gray-200 px-5 py-3.5 shrink-0">
          <div className="max-w-2xl mx-auto">
            <div className="flex gap-2.5 items-end bg-white border border-gray-200 rounded-xl p-2.5 focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-400/20 transition-all shadow-sm">
              <textarea
                ref={textRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                placeholder={!canChat ? 'Select a project first…' : agentStatus ? 'Agents are working…' : 'Ask about your research papers…'}
                rows={1}
                disabled={!!agentStatus || !canChat}
                className="flex-1 text-[13px] text-gray-800 placeholder:text-gray-400 resize-none focus:outline-none max-h-32 bg-transparent disabled:cursor-not-allowed"
                style={{ minHeight: '24px' }}
                onInput={(e) => {
                  e.target.style.height = 'auto'
                  e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
                }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || !!agentStatus || !canChat}
                className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center transition-all shrink-0',
                  input.trim() && !agentStatus && canChat ? 'bg-slate-500 hover:bg-slate-600 text-white shadow-sm' : 'bg-gray-100 text-gray-300 cursor-not-allowed',
                )}
              >
                <Send size={14} />
              </button>
            </div>
            <p className="text-[11px] text-gray-300 mt-2 text-center">Enter to send · Shift+Enter for new line · History is saved per project</p>
          </div>
        </div>

      </div>
    </div>
  )
}
