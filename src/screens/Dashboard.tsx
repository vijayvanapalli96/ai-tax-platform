// Challenge 07: the CPA landing page answers "what should I work on right now?"
// A ranked queue with visible reasons — not charts. Tiles are filters, not decor.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarClock, Hand, Users, ArrowRight } from 'lucide-react'
import { useStore } from '../data/store'
import { rankReturns } from '../lib/priority'
import { STAGE_META, daysUntil, dueLabel } from '../lib/meta'

type Filter = 'all' | 'overdue' | 'week' | 'blocked_me' | 'waiting_client'

export function Dashboard() {
  const { data, currentUser, pushJourney } = useStore()
  const [scope, setScope] = useState<'mine' | 'team'>(
    currentUser.roles.includes('admin') || currentUser.roles.includes('reviewer') ? 'team' : 'mine',
  )
  const [filter, setFilter] = useState<Filter>('all')
  const [shown, setShown] = useState(12)

  useEffect(() => {
    pushJourney({ path: '/dashboard', label: 'Dashboard' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ranked = useMemo(
    () => rankReturns(data, scope === 'mine' ? currentUser.id : undefined),
    [data, scope, currentUser.id],
  )

  const counts = useMemo(() => {
    const overdue = ranked.filter((r) => daysUntil(r.ret.dueDate) < 0)
    const week = ranked.filter((r) => daysUntil(r.ret.dueDate) >= 0 && daysUntil(r.ret.dueDate) <= 7)
    const blockedMe = ranked.filter((r) => r.ret.blockers.some((b) => b.ownerId === currentUser.id))
    const waiting = ranked.filter((r) =>
      data.tasks.some((t) => t.returnId === r.ret.id && t.status === 'waiting_client'),
    )
    return { overdue, week, blockedMe, waiting }
  }, [ranked, data.tasks, currentUser.id])

  const filtered = useMemo(() => {
    switch (filter) {
      case 'overdue':
        return counts.overdue
      case 'week':
        return counts.week
      case 'blocked_me':
        return counts.blockedMe
      case 'waiting_client':
        return counts.waiting
      default:
        return ranked
    }
  }, [filter, ranked, counts])

  const tiles: { key: Filter; label: string; count: number; icon: typeof AlertTriangle; tone: string }[] = [
    { key: 'overdue', label: 'Overdue', count: counts.overdue.length, icon: AlertTriangle, tone: 'text-rose-600 bg-rose-50 border-rose-100' },
    { key: 'week', label: 'Due this week', count: counts.week.length, icon: CalendarClock, tone: 'text-amber-600 bg-amber-50 border-amber-100' },
    { key: 'blocked_me', label: 'Blocked on you', count: counts.blockedMe.length, icon: Hand, tone: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
    { key: 'waiting_client', label: 'Waiting on clients', count: counts.waiting.length, icon: Users, tone: 'text-slate-600 bg-slate-50 border-slate-200' },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Good morning, {currentUser.name.split(' ')[0]}</h1>
          <p className="text-sm text-slate-500">
            {filtered.length} active {filter === 'all' ? 'returns' : 'matching returns'} · ranked by what needs you first
          </p>
        </div>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5 text-sm">
          <button
            onClick={() => setScope('mine')}
            className={`rounded-md px-3 py-1 font-medium ${scope === 'mine' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            My work
          </button>
          <button
            onClick={() => setScope('team')}
            className={`rounded-md px-3 py-1 font-medium ${scope === 'team' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            Whole firm
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(filter === t.key ? 'all' : t.key)}
            className={`rounded-xl border p-3 text-left transition ${
              filter === t.key ? 'ring-2 ring-indigo-300 ' + t.tone : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className={`inline-flex rounded-lg border p-1.5 ${t.tone}`}>
              <t.icon className="h-4 w-4" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">{t.count}</div>
            <div className="text-xs font-medium text-slate-500">{t.label}</div>
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800">
          Up next {filter !== 'all' && <button onClick={() => setFilter('all')} className="ml-2 text-xs font-medium text-indigo-600 hover:underline">clear filter</button>}
        </div>
        <div className="divide-y divide-slate-100">
          {filtered.slice(0, shown).map(({ ret, reasons }) => {
            const due = dueLabel(ret.dueDate)
            const openTasks = data.tasks.filter((t) => t.returnId === ret.id && t.status !== 'done').length
            return (
              <Link
                key={ret.id}
                to={`/returns/${ret.id}`}
                className="group flex items-center gap-4 px-4 py-3 hover:bg-indigo-50/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-slate-800">{ret.clientName}</span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                      {ret.formType} · {ret.year}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      {STAGE_META[ret.stage].staff}
                    </span>
                    {reasons.slice(0, 3).map((r, i) => (
                      <span
                        key={i}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          r.includes('overdue') || r.includes('blocked on you')
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {r}
                      </span>
                    ))}
                    {openTasks > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                        {openTasks} open task{openTasks > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    due.tone === 'overdue' ? 'text-rose-600' : due.tone === 'soon' ? 'text-amber-600' : 'text-slate-400'
                  }`}
                >
                  {due.text}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-indigo-500" />
              </Link>
            )
          })}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-slate-400">Nothing here — you’re caught up.</div>
          )}
        </div>
        {filtered.length > shown && (
          <button
            onClick={() => setShown((s) => s + 12)}
            className="w-full border-t border-slate-100 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50/50"
          >
            Show {Math.min(12, filtered.length - shown)} more of {filtered.length}
          </button>
        )}
      </div>
    </div>
  )
}
