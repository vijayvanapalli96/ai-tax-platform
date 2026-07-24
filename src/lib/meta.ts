// Shared vocabulary: stage pipeline with client-language vs staff-language labels
// (challenge 06), field-state styling tokens (challenge 08), and helpers.
import type { DocStatus, FieldState, Stage, TaskStatus } from '../data/types'

export const STAGE_ORDER: Stage[] = ['intake', 'documents', 'preparation', 'review', 'approval', 'filing', 'complete']

export const STAGE_META: Record<Stage, { staff: string; client: string; clientDesc: string }> = {
  intake: { staff: 'Intake', client: 'Getting set up', clientDesc: 'We’re setting up your file.' },
  documents: { staff: 'Documents', client: 'Gathering documents', clientDesc: 'We’re collecting everything needed for your return.' },
  preparation: { staff: 'Preparation', client: 'Preparing your return', clientDesc: 'Your preparer is building the return from your documents.' },
  review: { staff: 'Review', client: 'Double-checking', clientDesc: 'A second expert is checking every number.' },
  approval: { staff: 'Client approval', client: 'Your approval', clientDesc: 'Review and sign so we can file.' },
  filing: { staff: 'Filing', client: 'Filing with the IRS', clientDesc: 'We’re submitting your return.' },
  complete: { staff: 'Complete', client: 'Done', clientDesc: 'Your return has been filed and accepted.' },
}

// Challenge 08: one source of truth for what each field state means and looks like.
export const FIELD_STATE_META: Record<
  FieldState,
  { label: string; hint: string; chip: string; dot: string }
> = {
  ai: {
    label: 'AI-extracted',
    hint: 'Read from a document by AI — click to see the source and confirm it',
    chip: 'bg-violet-50 text-violet-700 border-violet-200',
    dot: 'bg-violet-500',
  },
  verified: {
    label: 'Verified',
    hint: 'A person checked this against the source',
    chip: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  editable: {
    label: 'Editable',
    hint: 'You can change this directly',
    chip: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
  },
  approval: {
    label: 'Needs approval',
    hint: 'Waiting on a reviewer decision before it’s final',
    chip: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  locked: {
    label: 'Locked',
    hint: 'Can’t be changed here — hover the lock to see why',
    chip: 'bg-slate-100 text-slate-500 border-slate-200',
    dot: 'bg-slate-400',
  },
}

export const TASK_STATUS_META: Record<TaskStatus, { label: string; chip: string }> = {
  open: { label: 'Open', chip: 'bg-slate-100 text-slate-600' },
  in_progress: { label: 'In progress', chip: 'bg-sky-50 text-sky-700' },
  waiting_client: { label: 'Waiting on client', chip: 'bg-amber-50 text-amber-700' },
  done: { label: 'Done', chip: 'bg-emerald-50 text-emerald-700' },
}

export const DOC_STATUS_META: Record<DocStatus, { label: string; chip: string }> = {
  processed: { label: 'Processed', chip: 'bg-emerald-50 text-emerald-700' },
  needs_review: { label: 'Needs review', chip: 'bg-amber-50 text-amber-700' },
  processing: { label: 'Processing', chip: 'bg-sky-50 text-sky-700' },
  requested: { label: 'Requested', chip: 'bg-slate-100 text-slate-500' },
}

export function daysUntil(iso: string): number {
  const now = new Date('2026-07-23T12:00:00')
  return Math.round((new Date(iso + 'T12:00:00').getTime() - now.getTime()) / 86400000)
}

export function dueLabel(iso: string): { text: string; tone: 'overdue' | 'soon' | 'ok' } {
  const d = daysUntil(iso)
  if (d < 0) return { text: `${-d}d overdue`, tone: 'overdue' }
  if (d === 0) return { text: 'due today', tone: 'soon' }
  if (d <= 5) return { text: `due in ${d}d`, tone: 'soon' }
  return { text: `due ${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`, tone: 'ok' }
}

export function timeAgo(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function confidenceTone(c: number): { label: string; bar: string; text: string } {
  if (c >= 0.9) return { label: 'High confidence', bar: 'bg-emerald-500', text: 'text-emerald-700' }
  if (c >= 0.75) return { label: 'Medium confidence', bar: 'bg-amber-500', text: 'text-amber-700' }
  return { label: 'Low confidence — check this', bar: 'bg-rose-500', text: 'text-rose-700' }
}
