import { useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Brain, Loader2, ArrowLeft } from 'lucide-react'

export default function LoginPage({ initialMode = 'login', onBack }) {
  const login    = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)
  const loading  = useAuthStore((s) => s.loading)
  const error    = useAuthStore((s) => s.error)

  const [mode, setMode] = useState(initialMode)   // 'login' | 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (mode === 'login') login(email, password)
    else register(name, email, password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f8fa] px-4">
      <div className="w-full max-w-sm">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-[13px] font-medium text-gray-500 hover:text-gray-800 transition-colors mb-6"
          >
            <ArrowLeft size={15} /> Back to home
          </button>
        )}
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl flex items-center justify-center shadow-sm mb-3">
            <Brain size={24} className="text-white" />
          </div>
          <h1 className="text-[18px] font-bold text-gray-900">K-Era ResearchPilot</h1>
          <p className="text-[13px] text-gray-500 mt-1">
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
        </div>

        <form onSubmit={submit} className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Full Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Kyaw Tun Nay" required />
            </div>
          )}
          <div>
            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          {error && <p className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

          <Button type="submit" size="lg" className="w-full justify-center" disabled={loading}>
            {loading ? <><Loader2 size={15} className="animate-spin" /> Please wait…</>
                     : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <p className="text-center text-[13px] text-gray-500 mt-5">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="font-semibold text-slate-800 hover:text-slate-950 transition-colors"
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
