import { useEffect, useRef, useState } from 'react'
import {
  Brain, ArrowRight, Upload, Search, FileText, GitCompare,
  Lightbulb, FileCheck2, MessageSquare, KeyRound,
  Sparkles, ShieldCheck, Zap, Network,
} from 'lucide-react'

/**
 * Reveal — fades/slides its children in when they scroll into view.
 * `delay` (ms) staggers siblings. Falls back to visible if the browser
 * has no IntersectionObserver.
 */
function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setShown(true); return }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setShown(true); io.disconnect() }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${shown ? 'in-view' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}

/**
 * Public marketing landing page — shown to logged-out visitors.
 * `onGetStarted('login' | 'register')` opens the auth screen.
 */
export default function LandingPage({ onGetStarted }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">

      {/* ---------- Top nav ---------- */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b border-slate-100">
        <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center shadow-sm">
              <Brain size={18} className="text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-[14px] font-bold tracking-tight">K-Era ResearchPilot</p>
              <p className="text-[11px] text-slate-400 -mt-0.5">Multi-Agent RAG</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onGetStarted('login')}
              className="px-4 py-2 text-[13px] font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign in
            </button>
            <button
              onClick={() => onGetStarted('register')}
              className="px-4 py-2 text-[13px] font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
            >
              Get started <ArrowRight size={14} />
            </button>
          </div>
        </nav>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        {/* glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-120px] left-1/2 w-[640px] h-[640px] rounded-full bg-gradient-to-br from-indigo-200/40 via-slate-200/40 to-transparent blur-3xl animate-float-glow" />
        </div>

        <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
          <span className="animate-fade-up inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[12px] font-medium text-slate-600 mb-6" style={{ animationDelay: '0ms' }}>
            <Sparkles size={13} className="text-amber-500" />
            Based on peer-reviewed research · IEEE InCIT 2026
          </span>

          <h1 className="animate-fade-up text-4xl sm:text-5xl md:text-[56px] font-extrabold tracking-tight leading-[1.05] text-slate-900" style={{ animationDelay: '90ms' }}>
            Turn a pile of papers into a
            <span className="animate-shimmer bg-gradient-to-r from-indigo-600 via-slate-900 to-indigo-600 bg-clip-text text-transparent"> literature review</span>.
          </h1>

          <p className="animate-fade-up mt-6 text-[16px] sm:text-[17px] text-slate-500 max-w-2xl mx-auto leading-relaxed" style={{ animationDelay: '180ms' }}>
            K-Era ResearchPilot reads your research PDFs and runs a team of five AI agents that
            <strong className="text-slate-700 font-semibold"> summarize, compare, find research gaps, and write a grounded report</strong> —
            with a chat that answers from your papers, not from guesswork.
          </p>

          <div className="animate-fade-up mt-9 flex flex-col sm:flex-row items-center justify-center gap-3" style={{ animationDelay: '270ms' }}>
            <button
              onClick={() => onGetStarted('register')}
              className="group w-full sm:w-auto px-6 py-3 text-[14px] font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
            >
              Start free <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onGetStarted('login')}
              className="w-full sm:w-auto px-6 py-3 text-[14px] font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:-translate-y-0.5 rounded-xl transition-all duration-200"
            >
              Sign in
            </button>
          </div>

          <p className="animate-fade-up mt-4 text-[12px] text-slate-400" style={{ animationDelay: '360ms' }}>
            Free default model included · or bring your own API key · no credit card
          </p>
        </div>
      </section>

      {/* ---------- Trust / stat strip ---------- */}
      <section className="border-y border-slate-100 bg-slate-50/60">
        <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            ['5', 'AI agents in the pipeline'],
            ['RAG', 'Answers grounded in your papers'],
            ['Free', 'Default model, no key needed'],
            ['BYOK', 'Any provider, your own key'],
          ].map(([big, small], i) => (
            <Reveal key={small} delay={i * 90}>
              <p className="text-2xl font-extrabold text-slate-900">{big}</p>
              <p className="text-[12px] text-slate-500 mt-1 leading-snug">{small}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <Reveal className="text-center mb-12">
          <p className="text-[12px] font-bold tracking-widest text-indigo-500 uppercase mb-2">How it works</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">A team of agents, in the right order</h2>
          <p className="mt-3 text-[15px] text-slate-500 max-w-xl mx-auto">
            Upload PDFs once. LangGraph orchestrates each agent, passing the work along the pipeline.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { icon: Search,     title: 'Retrieve',  desc: 'Finds the most relevant passages from your papers (vector search).' },
            { icon: FileText,   title: 'Summarize', desc: 'Writes a clear summary and key findings for every paper — in parallel.' },
            { icon: GitCompare, title: 'Compare',   desc: 'Builds a side-by-side comparison across all the papers.' },
            { icon: Lightbulb,  title: 'Find gaps', desc: 'Detects open problems and under-explored directions.' },
            { icon: FileCheck2, title: 'Report',    desc: 'Assembles a grounded literature-review report you can download.' },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 110} className="relative group">
              <div className="h-full bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <s.icon size={17} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-300">0{i + 1}</span>
                </div>
                <p className="text-[14px] font-bold text-slate-900">{s.title}</p>
                <p className="text-[12.5px] text-slate-500 mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="bg-slate-50/60 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <Reveal className="text-center mb-12">
            <p className="text-[12px] font-bold tracking-widest text-indigo-500 uppercase mb-2">What you get</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Everything a literature review needs</h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: MessageSquare, title: 'Research chat (RAG)', desc: 'Ask questions and get answers grounded in your uploaded papers, with the context it used. History is saved per project.' },
              { icon: FileText,      title: 'Auto summaries',       desc: 'A clean summary and key findings for each paper, generated by the summarization agent.' },
              { icon: Lightbulb,     title: 'Research gap detection', desc: 'Surfaces open problems and under-explored areas across the whole set of papers.' },
              { icon: GitCompare,    title: 'Comparison view',      desc: 'A structured side-by-side of methods, findings and limitations across papers.' },
              { icon: FileCheck2,    title: 'Downloadable reports', desc: 'Generate a full literature-review report and export it to share or submit.' },
              { icon: KeyRound,      title: 'Free model or BYOK',   desc: 'Start instantly on the free default model, or bring your own key (Groq, OpenAI, Gemini, OpenRouter…).' },
            ].map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 110} className="group bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-slate-100 border border-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <f.icon size={18} className="text-slate-700" />
                </div>
                <p className="text-[15px] font-bold text-slate-900">{f.title}</p>
                <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">{f.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Why it's trustworthy ---------- */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: ShieldCheck, title: 'Grounded, not hallucinated', desc: 'Every answer is retrieved from your papers first (RAG), so the output stays factual and traceable.' },
            { icon: Network,     title: 'Real multi-agent pipeline',  desc: 'Built on LangGraph with five specialized agents — and traced end-to-end in LangSmith.' },
            { icon: Zap,         title: 'Yours to control',           desc: 'Per-account data isolation and per-user API keys. Keys are stored server-side, never exposed to the browser.' },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 110} className="group text-center md:text-left">
              <div className="inline-flex w-11 h-11 rounded-xl bg-slate-900 text-white items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <c.icon size={19} />
              </div>
              <p className="text-[15px] font-bold text-slate-900">{c.title}</p>
              <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">{c.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Tech strip ---------- */}
      <section className="bg-slate-50/60 border-y border-slate-100">
        <div className="max-w-5xl mx-auto px-6 py-10 text-center">
          <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-widest mb-5">Built with</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {['React', 'FastAPI', 'LangGraph', 'PostgreSQL', 'ChromaDB', 'RAG', 'Groq', 'Jina Embeddings', 'LangSmith', 'Docker'].map((t, i) => (
              <Reveal key={t} as="span" delay={i * 55} className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[12px] font-medium text-slate-600 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200">
                {t}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 px-8 py-14 text-center">
          <div className="absolute inset-0 -z-0 opacity-30">
            <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/30 blur-3xl animate-float-soft" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-slate-400/20 blur-3xl animate-float-soft" style={{ animationDelay: '1.5s' }} />
          </div>
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Ready to review faster?
            </h2>
            <p className="mt-4 text-[15px] text-slate-300 max-w-xl mx-auto">
              Create an account, upload a few PDFs, and let the agents do the heavy reading.
            </p>
            <button
              onClick={() => onGetStarted('register')}
              className="group mt-8 inline-flex items-center gap-2 px-7 py-3.5 text-[14px] font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
            >
              Get started free <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
              <Brain size={15} className="text-white" />
            </div>
            <div className="leading-tight text-left">
              <p className="text-[13px] font-bold text-slate-800">K-Era ResearchPilot</p>
              <p className="text-[11px] text-slate-400">by Kyaw Tun · Rangsit University</p>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-[12px] text-slate-400 max-w-md">
              Implements “Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for
              Academic Literature Analysis” · IEEE InCIT 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
