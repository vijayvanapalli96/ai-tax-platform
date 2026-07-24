import { Sparkles, CheckCircle2, Pencil, Clock4, Lock } from 'lucide-react'
import type { FieldState } from '../data/types'
import { FIELD_STATE_META } from '../lib/meta'

const ICONS: Record<FieldState, typeof Sparkles> = {
  ai: Sparkles,
  verified: CheckCircle2,
  editable: Pencil,
  approval: Clock4,
  locked: Lock,
}

export function StateBadge({ state, title }: { state: FieldState; title?: string }) {
  const meta = FIELD_STATE_META[state]
  const Icon = ICONS[state]
  return (
    <span
      title={title ?? meta.hint}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.chip}`}
    >
      <Icon className="h-3 w-3" />
      {meta.label}
    </span>
  )
}
