import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useAppStore } from '@/store/useAppStore'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatFileSize } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { FileText, CheckCircle2, Loader2, Trash2, ArrowRight, Upload, UploadCloud, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const PILL_COLOR = {
  slate: 'bg-slate-100 text-slate-700',
  green:  'bg-green-100 text-green-700',
  orange: 'bg-orange-100 text-orange-700',
  red:    'bg-red-100 text-red-700',
  purple: 'bg-slate-100 text-slate-700',
}

export default function UploadPage() {
  const uploadedFiles    = useAppStore((s) => s.uploadedFiles)
  const addFiles         = useAppStore((s) => s.addFiles)
  const removeFile       = useAppStore((s) => s.removeFile)
  const startAnalysis    = useAppStore((s) => s.startAnalysis)
  const analysisStarted  = useAppStore((s) => s.analysisStarted)
  const analysisComplete = useAppStore((s) => s.analysisComplete)
  const apiConnected     = useAppStore((s) => s.apiConnected)
  const activeProjectId  = useAppStore((s) => s.activeProjectId)
  const projects         = useAppStore((s) => s.projects)
  const loadPapers       = useAppStore((s) => s.loadPapers)
  const navigate         = useNavigate()

  const activeProject = projects.find((p) => p.id === activeProjectId)

  // Always show the ACTIVE project's papers — never another project's.
  useEffect(() => {
    if (apiConnected) loadPapers(activeProjectId)
  }, [apiConnected, activeProjectId, loadPapers])

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const confirmDelete = async () => {
    setBusy(true); await removeFile(deleteTarget.id); setBusy(false); setDeleteTarget(null)
  }

  const onDrop = useCallback((f) => addFiles(f), [addFiles])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, multiple: true,
  })
  const allReady = uploadedFiles.length > 0 && uploadedFiles.every((f) => f.status === 'ready')

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <PageHeader breadcrumb={['Home', 'Upload Papers']} />

      {/* Centered content */}
      <div className="flex flex-col items-center px-6 pt-10 pb-16">
        <div className="w-full max-w-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Upload Research Papers</h2>
            <p className="text-[14px] text-gray-500">
              Upload multiple PDF papers to analyze
              {activeProject && <> — into <span className="font-semibold text-slate-700">{activeProject.name}</span></>}
            </p>
          </div>

          {/* Drop zone */}
          <div
            {...getRootProps()}
            className={cn(
              'flex flex-col items-center justify-center py-12 px-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 mb-6',
              isDragActive
                ? 'border-slate-400 bg-slate-50'
                : 'border-gray-300 bg-white hover:border-slate-300 hover:bg-slate-50/30',
            )}
          >
            <input {...getInputProps()} />
            <UploadCloud size={40} className={cn('mb-4', isDragActive ? 'text-slate-500 scale-110' : 'text-gray-300')} strokeWidth={1.5} />
            <p className="text-[14px] font-medium text-gray-600 mb-1">
              {isDragActive ? 'Drop your PDFs here' : 'Drag & drop PDF files here'}
            </p>
            <p className="text-[12px] text-gray-400 mb-4">or</p>
            <Button variant="primary" size="md" onClick={(e) => e.stopPropagation()}>
              Choose Files
            </Button>
          </div>

          {/* File list */}
          {uploadedFiles.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <p className="text-[13px] font-semibold text-gray-700">Uploaded Papers ({uploadedFiles.length})</p>
                {analysisComplete && (
                  <span className="flex items-center gap-1 text-[12px] text-green-600 font-medium">
                    <CheckCircle2 size={13} /> All indexed
                  </span>
                )}
              </div>
              <div className="divide-y divide-gray-100">
                {uploadedFiles.map((file, idx) => (
                  <div key={file.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0', PILL_COLOR[file.color] || PILL_COLOR.slate)}>
                      P{idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-gray-800 truncate">{file.name}</p>
                      <p className="text-[11px] text-gray-400">{formatFileSize(file.size)}</p>
                    </div>
                    {file.status === 'ready'
                      ? <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                      : file.status === 'error'
                      ? <AlertTriangle size={16} className="text-red-500 shrink-0" title="Processing failed — try re-uploading" />
                      : <Loader2 size={16} className="text-gray-400 animate-spin shrink-0" />
                    }
                    <button
                      onClick={() => setDeleteTarget(file)}
                      title="Delete paper"
                      className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-1 shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-gray-100 flex justify-end">
                {analysisComplete
                  ? <Button size="sm" onClick={() => navigate('/chat')}>Start Research Chat <ArrowRight size={13} /></Button>
                  : <Button size="sm" onClick={startAnalysis} disabled={!allReady || analysisStarted}>
                      {analysisStarted ? <><Loader2 size={13} className="animate-spin" /> Analyzing…</> : <>Start Analysis <ArrowRight size={13} /></>}
                    </Button>
                }
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete paper confirmation modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Paper">
        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle size={17} className="text-red-500" />
          </div>
          <p className="text-[13px] text-gray-600 leading-relaxed">
            Delete <span className="font-semibold text-gray-900">{deleteTarget?.name}</span>? This removes the paper and its analysis from the database. This action cannot be undone.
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
