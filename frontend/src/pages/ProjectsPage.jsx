import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Plus, FolderOpen, ArrowUpRight, Pencil, Trash2, AlertTriangle } from 'lucide-react'

export default function ProjectsPage() {
  const projects      = useAppStore((s) => s.projects)
  const addProject    = useAppStore((s) => s.addProject)
  const renameProject = useAppStore((s) => s.renameProject)
  const deleteProject = useAppStore((s) => s.deleteProject)
  const setActive     = useAppStore((s) => s.setActiveProject)
  const apiConnected  = useAppStore((s) => s.apiConnected)
  const navigate      = useNavigate()

  // Modal state
  const [createOpen, setCreateOpen]   = useState(false)
  const [renameTarget, setRenameTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [nameInput, setNameInput]     = useState('')
  const [busy, setBusy]               = useState(false)

  const openCreate = () => { setNameInput('My Research Project'); setCreateOpen(true) }
  const openRename = (e, proj) => { e.stopPropagation(); setNameInput(proj.name); setRenameTarget(proj) }
  const openDelete = (e, proj) => { e.stopPropagation(); setDeleteTarget(proj) }

  const confirmCreate = async () => {
    const name = nameInput.trim()
    if (!name) return
    setBusy(true)
    await addProject(name)
    setBusy(false); setCreateOpen(false); navigate('/upload')
  }
  const confirmRename = async () => {
    const name = nameInput.trim()
    if (name && name !== renameTarget.name) { setBusy(true); await renameProject(renameTarget.id, name); setBusy(false) }
    setRenameTarget(null)
  }
  const confirmDelete = async () => {
    setBusy(true); await deleteProject(deleteTarget.id); setBusy(false); setDeleteTarget(null)
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader
        breadcrumb={['Home', 'My Projects']}
        action={<Button size="sm" onClick={openCreate}><Plus size={13} /> New Project</Button>}
      />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">My Projects</h2>
          <p className="text-[13px] text-gray-500 mt-1">{projects.length} research projects</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Project Name</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Papers</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Last Updated</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((proj, i) => (
                <tr key={proj.id} className={cn('border-b border-gray-50 hover:bg-gray-50 transition-colors group cursor-pointer', i === projects.length-1 && 'border-b-0')}
                  onClick={() => { setActive(proj.id); navigate('/literature') }}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-gray-100 group-hover:bg-slate-50 rounded-lg flex items-center justify-center transition-colors">
                        <FolderOpen size={13} className="text-gray-400 group-hover:text-slate-500 transition-colors" />
                      </div>
                      <span className="text-[13px] font-medium text-gray-800">{proj.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500">{proj.papers}</td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500">{proj.lastUpdated}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={proj.status === 'completed' ? 'success' : 'warning'}>
                      {proj.status === 'completed' ? 'Completed' : 'Processing'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => openRename(e, proj)} title="Rename project"
                        className="p-1 rounded-md text-gray-300 hover:text-slate-700 hover:bg-gray-100 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={(e) => openDelete(e, proj)} title="Delete project"
                        className="p-1 rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 size={14} />
                      </button>
                      <ArrowUpRight size={15} className="text-gray-300 group-hover:text-slate-500 transition-colors" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create modal */}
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

      {/* Rename modal */}
      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)} title="Rename Project">
        <label className="block text-[12px] font-medium text-gray-600 mb-1.5">New name</label>
        <Input autoFocus value={nameInput} onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && confirmRename()} />
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" size="sm" onClick={() => setRenameTarget(null)}>Cancel</Button>
          <Button size="sm" onClick={confirmRename} disabled={busy || !nameInput.trim()}>Save</Button>
        </div>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Project">
        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle size={17} className="text-red-500" />
          </div>
          <p className="text-[13px] text-gray-600 leading-relaxed">
            Delete <span className="font-semibold text-gray-900">{deleteTarget?.name}</span>? This permanently removes its papers and analysis. This action cannot be undone.
          </p>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" size="sm" onClick={confirmDelete} disabled={busy}>Delete</Button>
        </div>
      </Modal>
    </div>
  )
}

function cn(...args) { return args.filter(Boolean).join(' ') }
