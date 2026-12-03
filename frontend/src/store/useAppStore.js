import { create } from 'zustand'
import { api } from '@/lib/api'

// Map a backend project (snake_case) to the shape the UI expects.
const mapProject = (p) => ({
  id: p.id,
  name: p.name,
  papers: p.paper_count ?? 0,
  lastUpdated: (p.created_at || '').slice(0, 10),
  status: p.status === 'completed' ? 'completed' : 'processing',
})

// Remember which project the user was working on, so a page refresh returns to
// it instead of jumping to the newest project.
const ACTIVE_KEY = 'activeProjectId'

export const readSavedProjectId = () => {
  try {
    const v = JSON.parse(localStorage.getItem(ACTIVE_KEY) ?? 'null')
    return typeof v === 'number' ? v : null
  } catch { return null }
}

const saveProjectId = (id) => {
  try {
    if (typeof id === 'number') localStorage.setItem(ACTIVE_KEY, JSON.stringify(id))
    else localStorage.removeItem(ACTIVE_KEY)
  } catch { /* storage unavailable — selection just won't persist */ }
}

export const clearSavedProjectId = () => saveProjectId(null)

// Map a backend paper to the shape the Upload page expects.
const mapPaper = (p) => ({
  id: p.id,
  name: p.filename,
  size: p.file_size || 0,
  status: p.status === 'ready' ? 'ready' : p.status === 'error' ? 'error' : 'uploading',
  color: 'slate',
})

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_PROJECTS = [
  { id: 'proj-1', name: 'Deep Learning for Medical Image Analysis', papers: 5, lastUpdated: '2025-05-12', status: 'completed' },
  { id: 'proj-2', name: 'Transformer in NLP',                       papers: 4, lastUpdated: '2025-05-10', status: 'completed' },
  { id: 'proj-3', name: 'Object Detection Methods',                 papers: 6, lastUpdated: '2025-05-08', status: 'completed' },
  { id: 'proj-4', name: 'Fake News Detection',                      papers: 4, lastUpdated: '2025-05-05', status: 'processing' },
  { id: 'proj-5', name: 'Recommender Systems',                      papers: 4, lastUpdated: '2025-05-01', status: 'completed' },
]

const MOCK_PAPERS = [
  { id: 'p1', name: 'Paper_1_DeepLearning.pdf',   size: 2361344, status: 'ready',  color: 'indigo' },
  { id: 'p2', name: 'Paper_2_CNN_Review.pdf',      size: 1887436, status: 'ready',  color: 'green'  },
  { id: 'p3', name: 'Paper_3_Transformer.pdf',     size: 2204672, status: 'ready',  color: 'orange' },
  { id: 'p4', name: 'Paper_4_MedicalImage.pdf',    size: 3355648, status: 'ready',  color: 'red'    },
]

const MOCK_SUMMARIES = [
  {
    id: 'p1', label: 'Paper 1', color: 'indigo',
    title: 'Deep Learning for Medical Image Analysis',
    summary: 'This paper explores deep learning techniques for medical image analysis, focusing on CNN architectures for disease detection. The study uses a large dataset and achieves high accuracy on benchmark tasks, demonstrating the potential of AI in clinical diagnosis workflows.',
  },
  {
    id: 'p2', label: 'Paper 2', color: 'green',
    title: 'A Review on CNN Architectures',
    summary: 'This paper provides a comprehensive review of different CNN architectures including ResNet, DenseNet, and EfficientNet. It compares their performance on various datasets, highlighting trade-offs between accuracy, speed, and model complexity for different real-world applications.',
  },
  {
    id: 'p3', label: 'Paper 3', color: 'orange',
    title: 'Transformers in Healthcare NLP',
    summary: 'This study investigates the application of transformer models in healthcare NLP tasks such as medical text classification, NER, and relation extraction. Pre-trained models like BioBERT significantly outperform traditional approaches across all evaluated benchmarks.',
  },
  {
    id: 'p4', label: 'Paper 4', color: 'red',
    title: 'Vision Transformers: A Survey',
    summary: 'A survey on vision transformer models including ViT, DeiT, and Swin Transformer. The paper discusses their advantages and limitations compared to CNNs, covering training strategies, attention mechanisms, and performance on image classification and detection tasks.',
  },
]

const MOCK_COMPARISON = {
  Methodologies: [
    { aspect: 'Model / Method', p1: 'CNN (ResNet50)', p2: 'DenseNet121', p3: 'Transformer (BERT)', p4: 'Vision Transformer (ViT)' },
    { aspect: 'Dataset',        p1: 'ChestX-ray14',   p2: 'ISIC 2019',    p3: 'MIMIC-III',          p4: 'ImageNet-1K' },
    { aspect: 'Accuracy',       p1: '92.3%',           p2: '93.1%',         p3: '91.7%',               p4: '94.2%' },
    { aspect: 'Year',           p1: '2022',            p2: '2021',          p3: '2023',                p4: '2022' },
    { aspect: 'Key Strength',   p1: 'High accuracy',  p2: 'Better feature reuse', p3: 'Good for NLP tasks', p4: 'Global attention' },
    { aspect: 'Limitation',     p1: 'Needs large data', p2: 'High computation', p3: 'Requires pretraining', p4: 'High memory cost' },
  ],
  Datasets: [
    { aspect: 'Dataset Name',   p1: 'ChestX-ray14', p2: 'ISIC 2019', p3: 'MIMIC-III', p4: 'ImageNet-1K' },
    { aspect: 'Size',           p1: '112,120',       p2: '25,331',    p3: '227,827',    p4: '1.28M' },
    { aspect: 'Modality',       p1: 'X-Ray',         p2: 'Dermoscopy', p3: 'Clinical Text', p4: 'RGB Image' },
    { aspect: 'Labels',         p1: '14 classes',    p2: '8 classes', p3: 'ICD codes',  p4: '1000 classes' },
    { aspect: 'Public',         p1: 'Yes',           p2: 'Yes',       p3: 'Restricted', p4: 'Yes' },
  ],
  Results: [
    { aspect: 'Accuracy',       p1: '92.3%', p2: '93.1%', p3: '91.7%', p4: '94.2%' },
    { aspect: 'F1 Score',       p1: '0.891', p2: '0.906', p3: '0.923', p4: '0.938' },
    { aspect: 'AUC-ROC',        p1: '0.94',  p2: '0.96',  p3: '0.93',  p4: '0.97' },
    { aspect: 'Inference Time', p1: '12ms',  p2: '15ms',  p3: '38ms',  p4: '52ms' },
  ],
  Limitations: [
    { aspect: 'Data Dependency', p1: 'Needs large data', p2: 'High computation', p3: 'Requires pretraining', p4: 'High memory cost' },
    { aspect: 'Explainability',  p1: 'Low',    p2: 'Medium', p3: 'High',   p4: 'Medium' },
    { aspect: 'Deployment',      p1: 'Easy',   p2: 'Medium', p3: 'Hard',   p4: 'Hard'   },
    { aspect: 'Generalizability',p1: 'Medium', p2: 'High',   p3: 'Medium', p4: 'High'   },
  ],
}

const MOCK_GAPS = [
  { id: 1, title: 'Limited Dataset Diversity', desc: 'Most studies use public datasets. There is a lack of research on more diverse and real-world datasets from different regions.', confidence: 'High' },
  { id: 2, title: 'Lack of Multimodal Approaches', desc: 'Few studies combine image, text, and clinical data. Multimodal fusion remains underexplored for clinical applications.', confidence: 'Medium' },
  { id: 3, title: 'Explainability and Interpretability', desc: 'Most deep learning models are black-box. There is a need for more explainable AI methods in medical imaging.', confidence: 'High' },
  { id: 4, title: 'Real-world Deployment', desc: 'Very limited research focuses on deploying models in real clinical environments and evaluating their real-world impact.', confidence: 'Medium' },
  { id: 5, title: 'Federated Learning Integration', desc: 'Privacy-preserving training across multiple hospital sites remains largely unexplored in the surveyed literature.', confidence: 'High' },
]

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create((set, get) => ({
  // --- Backend connection ---
  apiConnected: false,       // true once data is loaded from the API
  stats: { projects: 0, papers: 0, reviews: 0, gaps: 0 },  // real data only

  // Load live data from the backend. Falls back to mock data on failure,
  // so the UI keeps working even when the API is offline.
  initFromApi: async () => {
    try {
      const [projects, stats] = await Promise.all([api.getProjects(), api.getStats()])
      // Restore the project the user last worked on. `projects` only ever contains
      // THIS user's projects, so a saved id from another account simply won't match
      // and we fall back to the newest project.
      const saved = readSavedProjectId()
      const activeId = projects.some((p) => p.id === saved) ? saved : (projects[0]?.id ?? null)
      saveProjectId(activeId)
      set({ projects: projects.map(mapProject), stats, apiConnected: true, activeProjectId: activeId })
      // Load the active project's papers so the Upload page shows live data.
      await get().loadPapers(activeId)
    } catch (e) {
      console.warn('[api] backend offline — using mock data:', e.message)
      set({ apiConnected: false })
    }
  },

  // Load ONLY this project's papers. Every project has its own papers, so this
  // always replaces the list — never leaves another project's papers on screen.
  loadPapers: async (projectId) => {
    if (!get().apiConnected || typeof projectId !== 'number') {
      set({ uploadedFiles: [] })
      return
    }
    try {
      const papers = await api.getPapers(projectId)
      // Ignore a slow response if the user already switched to another project.
      if (get().activeProjectId !== projectId) return
      set({ uploadedFiles: papers.map(mapPaper) })
    } catch {
      if (get().activeProjectId === projectId) set({ uploadedFiles: [] })
    }
  },

  // --- Projects ---
  projects: [],
  activeProjectId: null,
  // Switching project must swap the papers too, or the previous project's papers
  // would still be shown under the new project.
  setActiveProject: (id) => {
    if (get().activeProjectId === id) return
    saveProjectId(id)   // survives a page refresh
    set({ activeProjectId: id, uploadedFiles: [], analysisStarted: false, analysisComplete: false })
    get().loadPapers(id)
  },

  // Create a project. Saves to the DB when the backend is connected,
  // otherwise adds it locally (offline/demo). Returns the new project id.
  addProject: async (name) => {
    if (get().apiConnected) {
      try {
        const proj = await api.createProject({ name })
        const mapped = mapProject(proj)
        saveProjectId(mapped.id)
        // A new project has no papers — start empty instead of inheriting the
        // previously-active project's list.
        set((s) => ({
          projects: [mapped, ...s.projects], activeProjectId: mapped.id,
          uploadedFiles: [], analysisStarted: false, analysisComplete: false,
        }))
        return mapped.id
      } catch (e) {
        console.warn('[api] createProject failed, adding locally:', e.message)
      }
    }
    const p = { id: `proj-${Date.now()}`, name, papers: 0, lastUpdated: new Date().toISOString().slice(0, 10), status: 'processing' }
    set((s) => ({
      projects: [p, ...s.projects], activeProjectId: p.id,
      uploadedFiles: [], analysisStarted: false, analysisComplete: false,
    }))
    return p.id
  },

  // Rename a project. Persists to the DB when connected, else updates locally.
  renameProject: async (id, name) => {
    const trimmed = (name || '').trim()
    if (!trimmed) return
    if (get().apiConnected && typeof id === 'number') {
      try { await api.updateProject(id, { name: trimmed }) }
      catch (e) { console.warn('[api] rename failed:', e.message) }
    }
    set((s) => ({ projects: s.projects.map((p) => p.id === id ? { ...p, name: trimmed } : p) }))
  },

  // Delete a project (and its papers/chunks). Persists to DB when connected.
  deleteProject: async (id) => {
    if (get().apiConnected && typeof id === 'number') {
      try { await api.deleteProject(id) }
      catch (e) { alert(`Could not delete project: ${e.message}`); return }
    }
    const wasActive = get().activeProjectId === id
    set((s) => {
      const projects = s.projects.filter((p) => p.id !== id)
      const activeProjectId = s.activeProjectId === id ? (projects[0]?.id ?? null) : s.activeProjectId
      return { projects, activeProjectId }
    })
    // The deleted project's papers must not linger under whatever becomes active.
    if (wasActive) {
      saveProjectId(get().activeProjectId)   // don't remember a deleted project
      await get().loadPapers(get().activeProjectId)
    }
    try { if (get().apiConnected) set({ stats: await api.getStats() }) } catch {}
  },

  // Ensure there is a real (DB-backed) active project to attach papers to.
  ensureActiveProject: async () => {
    const { activeProjectId, apiConnected } = get()
    if (!apiConnected) return activeProjectId
    if (typeof activeProjectId === 'number') return activeProjectId
    const proj = await api.createProject({ name: 'My Research Papers' })
    const mapped = mapProject(proj)
    saveProjectId(mapped.id)
    set((s) => ({ projects: [mapped, ...s.projects], activeProjectId: mapped.id, uploadedFiles: [] }))
    return mapped.id
  },

  // --- Upload papers ---
  uploadedFiles: [],
  analysisStarted: false,
  analysisComplete: false,

  addFiles: async (files) => {
    // Offline/demo: simulate as before.
    if (!get().apiConnected) {
      const newFiles = files.map((f, i) => ({
        id: `pf-${Date.now()}-${i}`, name: f.name, size: f.size,
        status: 'uploading', color: ['slate','green','orange','red','purple'][i % 5],
      }))
      set((s) => ({ uploadedFiles: [...s.uploadedFiles, ...newFiles] }))
      newFiles.forEach((f) => setTimeout(() => {
        set((s) => ({ uploadedFiles: s.uploadedFiles.map((u) => u.id === f.id ? { ...u, status: 'ready' } : u) }))
      }, 1500 + Math.random() * 1500))
      return
    }

    // Connected: upload each file to the backend → PostgreSQL + ChromaDB.
    const projectId = await get().ensureActiveProject()
    let anyProcessing = false
    for (const f of files) {
      const tempId = `tmp-${Date.now()}-${f.name}`
      set((s) => ({ uploadedFiles: [...s.uploadedFiles, { id: tempId, name: f.name, size: f.size, status: 'uploading', color: 'slate' }] }))
      try {
        const paper = await api.uploadPaper(projectId, f)
        const status = paper.status === 'ready' ? 'ready' : paper.status === 'error' ? 'error' : 'processing'
        if (status === 'processing') anyProcessing = true
        set((s) => ({
          uploadedFiles: s.uploadedFiles.map((u) => u.id === tempId
            ? { id: paper.id, name: paper.filename, size: paper.file_size, status, color: 'slate' }
            : u),
        }))
      } catch (e) {
        console.warn('[api] uploadPaper failed:', e.message)
        set((s) => ({ uploadedFiles: s.uploadedFiles.map((u) => u.id === tempId ? { ...u, status: 'error' } : u) }))
      }
    }
    // Refresh stats so the dashboard reflects the new papers.
    try { set({ stats: await api.getStats() }) } catch {}
    // Papers embed in the background on the server, so poll until they finish.
    if (anyProcessing) get()._pollPapers(projectId)
  },

  // Poll the backend until all uploaded papers reach ready/error. The upload
  // endpoint returns immediately with status "processing"; without this, the
  // spinner would never update.
  _pollingActive: false,
  _pollPapers: (projectId) => {
    if (get()._pollingActive) return
    set({ _pollingActive: true })
    let attempts = 0
    const tick = async () => {
      attempts += 1
      try {
        const papers = await api.getPapers(projectId)
        const byId = {}
        papers.forEach((p) => { byId[p.id] = p })
        set((s) => ({
          uploadedFiles: s.uploadedFiles.map((u) => {
            const p = byId[u.id]
            if (!p) return u
            const st = p.status === 'ready' ? 'ready' : p.status === 'error' ? 'error' : 'processing'
            return u.status === st ? u : { ...u, status: st }
          }),
        }))
      } catch { /* keep polling through transient network errors */ }
      const pending = get().uploadedFiles.some((u) => u.status === 'processing' || u.status === 'uploading')
      if (pending && attempts < 90) {       // cap at ~4.5 min as a safety net
        setTimeout(tick, 3000)
      } else {
        set({ _pollingActive: false })
        try { set({ stats: await api.getStats() }) } catch {}
      }
    }
    setTimeout(tick, 3000)
  },

  removeFile: async (id) => {
    // Delete from the database + ChromaDB when connected (real paper ids are numbers).
    if (get().apiConnected && typeof id === 'number') {
      try { await api.deletePaper(id) }
      catch (e) { alert(`Could not delete paper: ${e.message}`); return }
    }
    set((s) => ({ uploadedFiles: s.uploadedFiles.filter((f) => f.id !== id) }))
    try { if (get().apiConnected) set({ stats: await api.getStats() }) } catch {}
  },

  startAnalysis: () => {
    set({ analysisStarted: true, analysisComplete: false })
    setTimeout(() => set({ analysisComplete: true }), 4000)
  },

  // --- Summaries ---
  summaries: [],

  // --- Comparison ---
  comparison: {},

  // --- Gaps ---
  gaps: [],

  // --- Agent status (for pipeline display) ---
  agentStatus: null,

  // --- Report generation ---
  reportReady: false,
  reportGenerating: false,
  generateReport: () => {
    set({ reportGenerating: true, reportReady: false })
    const agents = [
      'Retrieval Agent — loading indexed chunks…',
      'Summarization Agent — extracting key findings…',
      'Comparison Agent — building cross-paper table…',
      'Gap Detection Agent — identifying research gaps…',
      'Report Agent — writing literature review…',
    ]
    let i = 0
    const tick = () => {
      if (i >= agents.length) {
        set({ agentStatus: null, reportGenerating: false, reportReady: true })
        return
      }
      set({ agentStatus: agents[i] })
      i++
      setTimeout(tick, 1600)
    }
    tick()
  },
}))
