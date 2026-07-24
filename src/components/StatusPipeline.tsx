// Challenge 06: one status truth, two zoom levels. Clients see plain-language
// stages and who's holding the ball; staff additionally see substeps + blockers.
import { Check, AlertCircle, User as UserIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TaxReturn } from '../data/types'
import { useStore } from '../data/store'
import { STAGE_META, STAGE_ORDER } from '../lib/meta'
import { linkTo } from '../lib/links'

export function StatusPipeline({ ret, audience }: { ret: TaxReturn; audience: 'client' | 'staff' }) {
  const { data } = useStore()
  const currentIdx = STAGE_ORDER.indexOf(ret.stage)
  const nextOwner =
    ret.blockers[0] != null
      ? data.users.find((u) => u.id === ret.blockers[0].ownerId)
      : data.users.find((u) => u.id === (ret.stage === 'approval' ? ret.clientId : ret.preparerId))

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center">
        {STAGE_ORDER.map((stage, i) => {
          const meta = STAGE_META[stage]
          const done = i < currentIdx
          const current = i === currentIdx
          return (
            <div key={stage} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : current
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                        : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <div
                  className={`mt-1.5 w-20 text-center text-[11px] leading-tight ${
                    current ? 'font-semibold text-indigo-700' : done ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {audience === 'client' ? meta.client : meta.staff}
                </div>
              </div>
              {i < STAGE_ORDER.length - 1 && (
                <div className={`mx-1 mb-5 h-0.5 flex-1 ${i < currentIdx ? 'bg-emerald-400' : 'bg-slate-200'}`} />
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-4 grid gap-2 border-t border-slate-100 pt-3 text-sm sm:grid-cols-2">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Right now</div>
          <p className="mt-0.5 text-slate-700">
            {audience === 'client' ? STAGE_META[ret.stage].clientDesc : ret.substep ?? STAGE_META[ret.stage].staff}
          </p>
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Next action</div>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-slate-700">
            <UserIcon className="h-3.5 w-3.5 text-slate-400" />
            {nextOwner?.name ?? 'Firm'}
            {audience === 'client' && nextOwner && !nextOwner.firmSide && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                that’s you
              </span>
            )}
          </p>
        </div>
      </div>

      {audience === 'staff' && ret.blockers.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Blocking completion</div>
          {ret.blockers.map((b) => {
            const owner = data.users.find((u) => u.id === b.ownerId)
            const inner = (
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
                {b.label}
                <span className="ml-auto shrink-0 text-xs text-slate-400">{owner?.name}</span>
              </span>
            )
            return b.linked ? (
              <Link key={b.id} to={linkTo(b.linked, data)} className="block rounded-md px-2 py-1 hover:bg-amber-50">
                {inner}
              </Link>
            ) : (
              <div key={b.id} className="px-2 py-1">
                {inner}
              </div>
            )
          })}
        </div>
      )}
      {audience === 'client' && ret.blockers.some((b) => b.ownerId === ret.clientId) && (
        <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          We’re waiting on one thing from you — check your task list below.
        </div>
      )}
    </div>
  )
}
