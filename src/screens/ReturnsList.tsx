import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { STAGE_META, STAGE_ORDER, dueLabel } from '../lib/meta'
import type { Stage } from '../data/types'

export function ReturnsList() {
  const { data } = useStore()
  const [q, setQ] = useState('')
  const [stage, setStage] = useState<Stage | 'all'>('all')
  const [shown, setShown] = useState(20)

  const filtered = useMemo(
    () =>
      data.returns.filter(
        (r) =>
          (stage === 'all' || r.stage === stage) &&
          (q === '' || r.clientName.toLowerCase().includes(q.toLowerCase())),
      ),
    [data.returns, q, stage],
  )

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Returns' }]} />
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold text-slate-900">Returns</h1>
        <span className="text-sm text-slate-400">{filtered.length} of {data.returns.length}</span>
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search clients…"
            className="w-56 rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value as Stage | 'all')}
          className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-600 focus:outline-none"
        >
          <option value="all">All stages</option>
          {STAGE_ORDER.map((s) => (
            <option key={s} value={s}>
              {STAGE_META[s].staff}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {filtered.slice(0, shown).map((r) => {
          const due = dueLabel(r.dueDate)
          return (
            <Link key={r.id} to={`/returns/${r.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50/40">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{r.clientName}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{r.formType}</span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                {STAGE_META[r.stage].staff}
              </span>
              {r.blockers.length > 0 && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                  {r.blockers.length} blocker{r.blockers.length > 1 ? 's' : ''}
                </span>
              )}
              <span
                className={`w-24 text-right text-xs font-medium ${
                  due.tone === 'overdue' ? 'text-rose-600' : due.tone === 'soon' ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                {due.text}
              </span>
            </Link>
          )
        })}
        {filtered.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-slate-400">No returns match — try clearing the search or stage filter.</div>
        )}
      </div>
      {filtered.length > shown && (
        <button
          onClick={() => setShown((s) => s + 20)}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
        >
          Show more
        </button>
      )}
    </div>
  )
}
