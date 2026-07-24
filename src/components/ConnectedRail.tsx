// Challenge 04: the "connected items" rail. Every screen that shows an object
// also shows what it's linked to, so moving between related things is one click
// and the relationship is always visible.
import { Link } from 'react-router-dom'
import { FileText, MessageSquare, CheckSquare, Hash, FolderOpen } from 'lucide-react'
import type { LinkRef } from '../data/types'
import { useStore } from '../data/store'
import { LINK_TYPE_LABEL, labelFor, linkTo } from '../lib/links'

const ICONS: Record<LinkRef['type'], typeof FileText> = {
  document: FileText,
  thread: MessageSquare,
  task: CheckSquare,
  field: Hash,
  return: FolderOpen,
}

export function ConnectedRail({ refs, title = 'Connected' }: { refs: LinkRef[]; title?: string }) {
  const { data } = useStore()
  if (refs.length === 0) return null
  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="pb-2 text-xs font-medium uppercase tracking-wide text-slate-400">{title}</div>
      <div className="space-y-1">
        {refs.map((ref) => {
          const Icon = ICONS[ref.type]
          return (
            <Link
              key={`${ref.type}-${ref.id}`}
              to={linkTo(ref, data)}
              className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-indigo-50/60"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span className="min-w-0">
                <span className="block truncate font-medium text-slate-700">{labelFor(ref, data)}</span>
                <span className="block text-[11px] text-slate-400">{LINK_TYPE_LABEL[ref.type]}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </aside>
  )
}
