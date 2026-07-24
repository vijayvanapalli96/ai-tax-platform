// Challenge 08: THE Field component. Every value on every screen renders through
// this, so the affordance language (what's clickable / editable / AI / locked)
// stays consistent for free.
import { useState } from 'react'
import { Sparkles, Lock, Pencil, CheckCircle2, Clock4, ChevronRight } from 'lucide-react'
import type { ReturnField } from '../data/types'
import { useStore } from '../data/store'
import { AIExplain } from './AIExplain'
import { StateBadge } from './StateBadge'

interface Props {
  field: ReturnField
  /** highlight ring when deep-linked (challenge 04) */
  highlighted?: boolean
  onInspect?: (field: ReturnField) => void
  compact?: boolean
}

export function FieldRow({ field, highlighted, onInspect, compact }: Props) {
  const { currentUser, isStaff, setFieldValue, approveField } = useStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(field.value)

  const clickableToSource = !!field.extraction
  const canApprove = isStaff && currentUser.roles.includes('reviewer') && field.state === 'approval'

  const valueEl = (() => {
    switch (field.state) {
      case 'ai':
        return (
          <button
            onClick={() => setOpen((v) => !v)}
            title="AI-extracted — click to see the source and confirm"
            className="group inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-semibold text-violet-800 underline decoration-violet-400 decoration-dotted underline-offset-4 hover:bg-violet-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
            {field.value}
          </button>
        )
      case 'verified':
        return (
          <button
            onClick={() => (clickableToSource ? setOpen((v) => !v) : undefined)}
            title={clickableToSource ? 'Verified — click to revisit the source' : 'Verified'}
            className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-semibold text-slate-800 ${clickableToSource ? 'hover:bg-emerald-50' : 'cursor-default'}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            {field.value}
          </button>
        )
      case 'editable':
        return editing ? (
          <span className="inline-flex items-center gap-1.5">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setFieldValue(field.id, draft, currentUser.name)
                  setEditing(false)
                }
                if (e.key === 'Escape') setEditing(false)
              }}
              className="w-40 rounded-md border border-sky-300 px-2 py-0.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-200"
            />
            <button
              onClick={() => {
                setFieldValue(field.id, draft, currentUser.name)
                setEditing(false)
              }}
              className="rounded-md bg-sky-600 px-2 py-0.5 text-xs font-medium text-white"
            >
              Save
            </button>
          </span>
        ) : (
          <button
            onClick={() => {
              setDraft(field.value)
              setEditing(true)
            }}
            title="Editable — click to change"
            className="group inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-2 py-0.5 font-semibold text-slate-800 hover:border-sky-400 hover:bg-sky-50"
          >
            {field.value}
            <Pencil className="h-3 w-3 text-slate-400 group-hover:text-sky-500" />
          </button>
        )
      case 'approval':
        return (
          <span className="inline-flex items-center gap-2">
            <button
              onClick={() => setOpen((v) => !v)}
              title="Pending approval — click to see the source"
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800 hover:bg-amber-100"
            >
              <Clock4 className="h-3.5 w-3.5 text-amber-500" />
              {field.value}
            </button>
            {canApprove && (
              <button
                onClick={() => approveField(field.id, currentUser.name)}
                className="rounded-md bg-amber-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-amber-700"
              >
                Approve
              </button>
            )}
          </span>
        )
      case 'locked':
        return (
          <span
            title={field.lockedReason}
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md px-1.5 py-0.5 font-semibold text-slate-500"
          >
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            {field.value}
          </span>
        )
    }
  })()

  return (
    <div
      id={`field-${field.id}`}
      className={`relative rounded-lg border px-3 py-2.5 transition-shadow ${
        highlighted ? 'border-violet-400 ring-2 ring-violet-200' : 'border-slate-200'
      } bg-white`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono">{field.form} · line {field.line}</span>
          </div>
          <div className="truncate text-sm text-slate-600">{field.label}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {valueEl}
          {!compact && <StateBadge state={field.state} title={field.lockedReason} />}
          {onInspect && field.extraction && (
            <button
              onClick={() => onInspect(field)}
              title="Open side-by-side with the source document"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {open && field.extraction && (
        <div className="absolute right-0 top-full z-30 mt-1">
          <AIExplain field={field} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}
