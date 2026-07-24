// Challenge 09: search, filters, and hierarchy tested against ~300 generated
// documents. Clients automatically see only their own; staff see the firm's.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, FileText } from 'lucide-react'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { DOC_STATUS_META, timeAgo } from '../lib/meta'
import type { DocKind, DocStatus } from '../data/types'

const KINDS: DocKind[] = ['W-2', '1099-INT', '1099-DIV', '1099-NEC', '1098', 'K-1', 'Receipt', 'Prior Return']
const STATUSES: DocStatus[] = ['processed', 'needs_review', 'processing', 'requested']

export function DocumentsList() {
  const { data, isStaff, currentUser, personalMode } = useStore()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<DocKind | 'all'>('all')
  const [status, setStatus] = useState<DocStatus | 'all'>('all')
  const [shown, setShown] = useState(30)

  const myReturnIds = useMemo(() => {
    if (isStaff) return null // staff see everything
    const mine = data.returns.filter(
      (r) => r.clientId === currentUser.id || (personalMode && r.id === currentUser.personalReturnId),
    )
    const ids = new Set(mine.map((r) => r.id))
    if (ids.size === 0) ids.add('ret-chen') // demo fallback for the sample client
    return ids
  }, [isStaff, data.returns, currentUser, personalMode])

  const filtered = useMemo(
    () =>
      data.documents.filter((d) => {
        if (myReturnIds && !myReturnIds.has(d.returnId)) return false
        if (kind !== 'all' && d.kind !== kind) return false
        if (status !== 'all' && d.status !== status) return false
        if (q) {
          const ret = data.returns.find((r) => r.id === d.returnId)
          const hay = `${d.name} ${d.issuer} ${ret?.clientName ?? ''}`.toLowerCase()
          if (!hay.includes(q.toLowerCase())) return false
        }
        return true
      }),
    [data.documents, data.returns, myReturnIds, q, kind, status],
  )

  const needsAttention = filtered.filter((d) => d.status === 'needs_review').length

  return (
    <div>
      <Breadcrumbs items={[isStaff ? { label: 'Dashboard', to: '/dashboard' } : { label: 'Home', to: '/home' }, { label: 'Documents' }]} />
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold text-slate-900">{isStaff ? 'Documents' : 'My documents'}</h1>
        <span className="text-sm text-slate-400">
          {filtered.length.toLocaleString()} of {(myReturnIds ? data.documents.filter((d) => myReturnIds.has(d.returnId)) : data.documents).length.toLocaleString()}
        </span>
        {needsAttention > 0 && (
          <button
            onClick={() => setStatus(status === 'needs_review' ? 'all' : 'needs_review')}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status === 'needs_review' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
          >
            {needsAttention} need review
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, issuer, client…"
            className="w-64 rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <select value={kind} onChange={(e) => setKind(e.target.value as DocKind | 'all')} className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-600">
          <option value="all">All types</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as DocStatus | 'all')} className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-600">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{DOC_STATUS_META[s].label}</option>
          ))}
        </select>
        {(q || kind !== 'all' || status !== 'all') && (
          <button
            onClick={() => {
              setQ('')
              setKind('all')
              setStatus('all')
            }}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {filtered.slice(0, shown).map((d) => {
          const ret = data.returns.find((r) => r.id === d.returnId)
          const meta = DOC_STATUS_META[d.status]
          return (
            <Link key={d.id} to={`/docs/${d.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50/40">
              <FileText className="h-4 w-4 shrink-0 text-slate-300" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-800">{d.name}</span>
                {isStaff && <span className="block truncate text-xs text-slate-400">{ret?.clientName}</span>}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{d.kind}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.chip}`}>{meta.label}</span>
              <span className="w-16 text-right text-xs text-slate-400">{timeAgo(d.uploadedAt)}</span>
            </Link>
          )
        })}
        {filtered.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-slate-400">
            No documents match. Try fewer filters — or clear the search.
          </div>
        )}
      </div>
      {filtered.length > shown && (
        <button
          onClick={() => setShown((s) => s + 30)}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
        >
          Show 30 more ({(filtered.length - shown).toLocaleString()} remaining)
        </button>
      )}
    </div>
  )
}
