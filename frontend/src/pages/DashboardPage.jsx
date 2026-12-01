import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'
import {
  FolderKanban, FileText, BookOpenCheck, Flag,
  Plus, Eye
} from 'lucide-react'

const STATS = [
  { key: 'projects', label: 'Total Projects',     Icon: FolderKanban,  color: 'text-slate-600', bg: 'bg-slate-50' },
  { key: 'papers',   label: 'Papers Uploaded',    Icon: FileText,      color: 'text-cyan-600',   bg: 'bg-cyan-50'   },
  { key: 'reviews',  label: 'Literature Reviews', Icon: BookOpenCheck, color: 'text-green-600',  bg: 'bg-green-50'  },
  { key: 'gaps',     label: 'Gaps Identified',    Icon: Flag,          color: 'text-orange-600', bg: 'bg-orange-50' },
]

export default function DashboardPage() {
  const projects   = useAppStore((s) => s.projects)
  const addProject = useAppStore((s) => s.addProject)
  const setActive  = useAppStore((s) => s.setActiveProject)
  const navigate   = useNavigate()

  const stats = useAppStore((s) => s.stats)
  const apiConnected = useAppStore((s) => s.apiConnected)

  const [createOpen, setCreateOpen] = useState(false)
  const [nameInput, setNameInput]   = useState('My Research Project')
  const [busy, setBusy]             = useState(false)

  const confirmCreate = async () => {
    const name = nameInput.trim()
    if (!name) return
    setBusy(true); await addProject(name); setBusy(false)
    setCreateOpen(false); navigate('/upload')
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">

      {/* Page title banner */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <h1 className="text-[26px] font-bold text-gray-900 tracking-tight">K-Era ResearchPilot</h1>
        <p className="text-[14px] text-gray-500 mt-1">Multi-Agent RAG for Literature Review and Research Gap Identification</p>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-8">

        {/* Header row */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[20px] font-bold text-gray-900">Dashboard</h2>
              <span className={cn(
                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                apiConnected ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200',
              )}>
                <span className={cn('w-1.5 h-1.5 rounded-full', apiConnected ? 'bg-green-500' : 'bg-amber-500')} />
                {apiConnected ? 'Live database' : 'Offline · demo mode'}
              </span>
            </div>
            <p className="text-[13px] text-gray-500 mt-0.5">Overview of your research projects</p>
          </div>
          <Button size="md" onClick={() => { setNameInput('My Research Project'); setCreateOpen(true) }}>
            <Plus size={15} /> New Project
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STATS.map(({ key, label, Icon, color, bg }) => (
            <div key={key} className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', bg)}>
                <Icon size={22} className={color} />
              </div>
              <div>
                <p className="text-[13px] text-gray-500 font-medium">{label}</p>
                <p className="text-[26px] font-bold text-gray-900 leading-tight">{stats[key]}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Projects */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-[15px] font-bold text-gray-900">Recent Projects</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left px-6 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Project Name</th>
                <th className="text-left px-6 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Papers</th>
                <th className="text-left px-6 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Last Updated</th>
                <th className="text-left px-6 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.slice(0, 6).map((proj) => (
                <tr
                  key={proj.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70 transition-colors group cursor-pointer"
                  onClick={() => { setActive(proj.id); navigate('/literature') }}
                >
                  <td className="px-6 py-4 text-[13.5px] font-medium text-gray-800">{proj.name}</td>
                  <td className="px-6 py-4 text-[13px] text-gray-500">{proj.papers}</td>
                  <td className="px-6 py-4 text-[13px] text-gray-500">{proj.lastUpdated}</td>
                  <td className="px-6 py-4">
                    <Badge variant={proj.status === 'completed' ? 'success' : 'warning'}>
                      {proj.status === 'completed' ? 'Completed' : 'Processing'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Eye size={16} className="text-gray-300 group-hover:text-slate-500 transition-colors" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* New Project modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Project">
        {!apiConnected && (
          <p className="text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
            ⚠️ Backend offline — this project won’t be saved to the database. Start the backend and refresh to save for real.
          </p>
        )}
        <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Project name</label>
        <Input autoFocus value={nameInput} onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && confirmCreate()} placeholder="e.g. Deep Learning Survey" />
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={confirmCreate} disabled={busy || !nameInput.trim()}>Create</Button>
        </div>
      </Modal>
    </div>
  )
}
