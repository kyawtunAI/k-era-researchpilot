// Thin wrapper around the FastAPI backend.
// Override the base URL with a VITE_API_URL env var if needed.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function authHeader() {
  const saved = JSON.parse(localStorage.getItem('auth') || 'null')
  return saved?.token ? { Authorization: `Bearer ${saved.token}` } : {}
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      ...options,
    })
  } catch (networkErr) {
    // Backend unreachable — flag it so callers can fall back to demo/mock.
    const err = new Error('Backend offline')
    err.offline = true
    throw err
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(errorText(body, res.status))
  }
  // 204 No Content (e.g. DELETE) has an empty body — nothing to parse.
  if (res.status === 204) return null
  return res.json()
}

// FastAPI reports simple errors as a string, but validation errors as a LIST of
// objects. Passing that list straight to Error() renders "[object Object]" and
// hides the real problem — so flatten it into readable text.
function errorText(body, status) {
  const d = body?.detail
  if (typeof d === 'string' && d) return d
  if (Array.isArray(d) && d.length) {
    return d.map((e) => {
      const where = Array.isArray(e.loc) ? e.loc.filter((x) => x !== 'body').join('.') : ''
      return where ? `${where}: ${e.msg}` : e.msg
    }).join('; ')
  }
  if (d && typeof d === 'object') return JSON.stringify(d)
  return `API ${status}`
}

// Multipart upload (no JSON Content-Type — the browser sets the boundary).
async function uploadForm(path, formData) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, { method: 'POST', headers: authHeader(), body: formData })
  } catch (networkErr) {
    const err = new Error('Backend offline')
    err.offline = true
    throw err
  }
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    throw new Error(detail.detail || `API ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Auth
  login:        (body)         => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register:     (body)         => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me:           ()             => request('/auth/me'),
  // Data
  health:       ()             => request('/health'),
  getStats:     ()             => request('/stats'),
  getProjects:  ()             => request('/projects'),
  createProject:(body)         => request('/projects', { method: 'POST', body: JSON.stringify(body) }),
  updateProject:(id, body)     => request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteProject:(id)           => request(`/projects/${id}`, { method: 'DELETE' }),
  getPapers:    (projectId)    => request(`/papers${projectId ? `?project_id=${projectId}` : ''}`),
  createPaper:  (body)         => request('/papers', { method: 'POST', body: JSON.stringify(body) }),
  deletePaper:  (id)           => request(`/papers/${id}`, { method: 'DELETE' }),
  uploadPaper:  (projectId, file) => {
    const fd = new FormData()
    fd.append('project_id', projectId)
    fd.append('file', file)
    return uploadForm('/papers/upload', fd)
  },
  getGaps:      (projectId)    => request(`/gaps${projectId ? `?project_id=${projectId}` : ''}`),
  getUsers:     ()             => request('/users'),
  search:       (q, k = 3)     => request(`/search?q=${encodeURIComponent(q)}&k=${k}`),

  // --- AI pipeline (Step 8/9) ---
  llmStatus:    ()             => request('/llm'),
  setLlm:       (body)         => request('/llm', { method: 'POST', body: JSON.stringify(body) }),
  llmModels:    ()             => request('/llm/models'),
  pullModel:    (name)         => request('/llm/pull', { method: 'POST', body: JSON.stringify({ name }) }),
  pullStatus:   (name)         => request(`/llm/pull/status?name=${encodeURIComponent(name)}`),
  chat:         (projectId, message) => request('/chat', { method: 'POST', body: JSON.stringify({ project_id: projectId, message }) }),
  chatHistory:  (projectId)    => request(`/chat/history?project_id=${projectId}`),
  clearChat:    (projectId)    => request(`/chat/history?project_id=${projectId}`, { method: 'DELETE' }),
  getSummaries: (projectId)    => request(`/summaries?project_id=${projectId}`),
  // force=true re-runs the agent from scratch instead of returning the cached result.
  // (!! coerces to a real boolean — guards against a click event being passed in.)
  runSummarize: (projectId, force = false) => request(`/projects/${projectId}/summarize?force=${!!force}`, { method: 'POST' }),
  runGaps:      (projectId, force = true)  => request(`/projects/${projectId}/gaps?force=${!!force}`, { method: 'POST' }),
  runCompare:   (projectId)    => request(`/projects/${projectId}/compare`, { method: 'POST' }),
  getComparison:(projectId)    => request(`/projects/${projectId}/comparison`),
  getReport:    (projectId)    => request(`/reports?project_id=${projectId}`),
  runReport:    (projectId, force = true)  => request(`/projects/${projectId}/report?force=${!!force}`, { method: 'POST' }),
}

export { BASE as API_BASE }
