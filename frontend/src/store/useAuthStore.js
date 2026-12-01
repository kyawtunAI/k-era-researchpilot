import { create } from 'zustand'
import { api } from '@/lib/api'
import { clearSavedProjectId } from '@/store/useAppStore'

// Restore any saved session from localStorage.
const saved = JSON.parse(localStorage.getItem('auth') || 'null')

export const useAuthStore = create((set) => ({
  user:  saved?.user  || null,
  token: saved?.token || null,
  isAuthenticated: !!saved?.token,
  error: null,
  loading: false,

  // Log in. Falls back to a local demo session if the backend is offline,
  // so the UI flow still works without a running server.
  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const data = await api.login({ email, password })
      const auth = { token: data.access_token, user: data.user }
      localStorage.setItem('auth', JSON.stringify(auth))
      set({ ...auth, isAuthenticated: true, loading: false })
      return true
    } catch (e) {
      if (e.offline) {
        const auth = { token: 'demo-token', user: { name: email.split('@')[0] || 'Demo User', email, role: 'student' } }
        localStorage.setItem('auth', JSON.stringify(auth))
        set({ ...auth, isAuthenticated: true, loading: false })
        return true
      }
      set({ error: e.message, loading: false })
      return false
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null })
    try {
      const data = await api.register({ name, email, password })
      const auth = { token: data.access_token, user: data.user }
      localStorage.setItem('auth', JSON.stringify(auth))
      set({ ...auth, isAuthenticated: true, loading: false })
      return true
    } catch (e) {
      if (e.offline) {
        const auth = { token: 'demo-token', user: { name, email, role: 'student' } }
        localStorage.setItem('auth', JSON.stringify(auth))
        set({ ...auth, isAuthenticated: true, loading: false })
        return true
      }
      set({ error: e.message, loading: false })
      return false
    }
  },

  logout: () => {
    localStorage.removeItem('auth')
    clearSavedProjectId()   // don't carry one account's project into the next
    set({ user: null, token: null, isAuthenticated: false, error: null })
  },
}))
