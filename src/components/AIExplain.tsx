// Challenge 10: the one AI-explanation pattern used everywhere an AI value appears.
// What it did → why → evidence → uncertainty → what to do → how to correct it.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, ExternalLink, Check, Pencil, X } from 'lucide-react'
import type { ReturnField } from '../data/types'
import { useStore } from '../data/store'
import { confidenceTone } from '../lib/meta'

export function AIExplain({ field, onClose }: { field: ReturnField; onClose: () => void }) {
  const { data, currentUser, verifyField, correctField } = useStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(field.value)
  const ex = field.extraction
  if (!ex) return null
  const doc = data.documents.find((d) => d.id === ex.docId)
  const tone = confidenceTone(ex.confidence)

  return (
    <div className="w-[26rem] max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-violet-700">
          <Sparkles className="h-4 w-4" /> How the AI got this value
        </div>
        <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 px-4 py-3 text-sm">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">What it did</div>
          <p className="mt-0.5 text-slate-700">{ex.rationale}</p>
          {ex.transformation && (
            <p className="mt-1 rounded-md bg-slate-50 px-2 py-1.5 font-mono text-xs text-slate-600">
              {ex.transformation}
            </p>
          )}
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Evidence</div>
          <Link
            to={`/docs/${ex.docId}?field=${field.id}`}
            className="mt-1 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 hover:border-violet-300 hover:bg-violet-50/50"
          >
            <div>
              <div className="font-medium text-slate-800">{doc?.name ?? 'Source document'}</div>
              <div className="text-xs text-slate-500">
                Page {ex.region.page} · read as “{ex.rawText}”
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400" />
          </Link>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Confidence</div>
            <span className={`text-xs font-semibold ${tone.text}`}>
              {Math.round(ex.confidence * 100)}% · {tone.label}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
            <div className={`h-1.5 rounded-full ${tone.bar}`} style={{ width: `${ex.confidence * 100}%` }} />
          </div>
          {ex.uncertainty && <p className="mt-1.5 text-xs text-rose-600">{ex.uncertainty}</p>}
        </div>

        {editing ? (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-32 rounded-md border border-sky-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200"
            />
            <button
              onClick={() => {
                correctField(field.id, draft, currentUser.name)
                onClose()
              }}
              className="rounded-md bg-sky-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-700"
            >
              Save correction
            </button>
            <button onClick={() => setEditing(false)} className="text-sm text-slate-500 hover:text-slate-700">
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => {
                verifyField(field.id, currentUser.name)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Check className="h-4 w-4" /> Looks right — verify
            </button>
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-4 w-4" /> Fix the value
            </button>
          </div>
        )}
        <p className="text-[11px] text-slate-400">
          Verifying or correcting marks this field as human-checked. The AI never overwrites your correction.
        </p>
      </div>
    </div>
  )
}
