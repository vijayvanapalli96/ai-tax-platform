// The return's home: status, tasks, conversations, AI digest, connected items.
// The hub the navigation model (04) keeps bringing you back to.
import { useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Sparkles, ArrowRight, Check } from 'lucide-react'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { StatusPipeline } from '../components/StatusPipeline'
import { ThreadView } from '../components/ThreadView'
import { ConnectedRail } from '../components/ConnectedRail'
import { TASK_STATUS_META, dueLabel, confidenceTone } from '../lib/meta'
import { LINK_TYPE_LABEL, labelFor, linkTo } from '../lib/links'

export function ReturnOverview() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const highlightTask = params.get('task')
  const { data, isStaff, currentUser, completeTask, pushJourney } = useStore()

  const ret = data.returns.find((r) => r.id === id)
  const tasks = data.tasks.filter((t) => t.returnId === id)
  const threads = data.threads.filter(
    (t) => t.returnId === id && (isStaff || t.messages.some((m) => m.visibility === 'client')),
  )
  const fields = data.fields.filter((f) => f.returnId === id)
  const docs = data.documents.filter((d) => d.returnId === id)

  useEffect(() => {
    if (ret) pushJourney({ path: `/returns/${ret.id}`, label: ret.clientName })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ret?.id])

  useEffect(() => {
    if (highlightTask) document.getElementById(`task-${highlightTask}`)?.scrollIntoView({ block: 'center' })
  }, [highlightTask])

  const aiDigest = useMemo(() => {
    const extracted = fields.filter((f) => f.extraction)
    const needAttention = extracted.filter((f) => f.state === 'ai' && (f.extraction!.confidence < 0.75 || f.extraction!.uncertainty))
    const unconfirmed = extracted.filter((f) => f.state === 'ai')
    const avg = extracted.length ? extracted.reduce((s, f) => s + f.extraction!.confidence, 0) / extracted.length : 0
    return { extracted, needAttention, unconfirmed, avg }
  }, [fields])

  if (!ret) return <p className="text-slate-500">Return not found.</p>

  return (
    <div>
      <Breadcrumbs
        items={[
          isStaff ? { label: 'Dashboard', to: '/dashboard' } : { label: 'Home', to: '/home' },
          ...(isStaff ? [{ label: 'Returns', to: '/returns' }] : []),
          { label: ret.clientName },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold text-slate-900">{ret.clientName}</h1>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
          {ret.formType} · {ret.year}
        </span>
        {fields.length > 0 && (
          <Link
            to={`/returns/${ret.id}/review`}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Open return review <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          <StatusPipeline ret={ret} audience={isStaff ? 'staff' : 'client'} />

          {isStaff && aiDigest.extracted.length > 0 && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-violet-800">
                <Sparkles className="h-4 w-4" /> AI extraction digest
              </div>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
                <span>
                  <span className="font-semibold text-slate-800">{aiDigest.extracted.length}</span> values extracted from{' '}
                  {docs.length} documents
                </span>
                <span>
                  avg confidence{' '}
                  <span className={`font-semibold ${confidenceTone(aiDigest.avg).text}`}>
                    {Math.round(aiDigest.avg * 100)}%
                  </span>
                </span>
                <span>
                  <span className="font-semibold text-slate-800">{aiDigest.unconfirmed.length}</span> awaiting human
                  confirmation
                </span>
              </div>
              {aiDigest.needAttention.length > 0 && (
                <Link
                  to={`/returns/${ret.id}/review?field=${aiDigest.needAttention[0].id}`}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
                >
                  {aiDigest.needAttention.length} low-confidence value{aiDigest.needAttention.length > 1 ? 's' : ''} to
                  check first <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {tasks.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800">Tasks</div>
              <div className="divide-y divide-slate-100">
                {tasks.map((t) => {
                  const owner = data.users.find((u) => u.id === t.ownerId)
                  const due = dueLabel(t.due)
                  const meta = TASK_STATUS_META[t.status]
                  return (
                    <div
                      id={`task-${t.id}`}
                      key={t.id}
                      className={`px-4 py-2.5 ${highlightTask === t.id ? 'bg-indigo-50/70 ring-2 ring-inset ring-indigo-200' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm font-medium ${t.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                            {t.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className={`rounded-full px-2 py-0.5 font-medium ${meta.chip}`}>{meta.label}</span>
                            <span className={due.tone === 'overdue' ? 'font-medium text-rose-600' : 'text-slate-400'}>{due.text}</span>
                            <span className="text-slate-400">· {owner?.id === currentUser.id ? 'yours' : owner?.name}</span>
                          </div>
                        </div>
                        {t.status !== 'done' && (isStaff || t.ownerId === currentUser.id) && (
                          <button
                            onClick={() => completeTask(t.id)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" /> Done
                          </button>
                        )}
                      </div>
                      {t.linked.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {t.linked.map((ref) => (
                            <Link
                              key={`${ref.type}-${ref.id}`}
                              to={linkTo(ref, data)}
                              className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                            >
                              {LINK_TYPE_LABEL[ref.type]}: {labelFor(ref, data)}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {threads.map((t) => (
            <ThreadView key={t.id} thread={t} />
          ))}
        </div>

        <div className="space-y-4">
          <ConnectedRail
            title="Documents"
            refs={docs.slice(0, 8).map((d) => ({ type: 'document' as const, id: d.id }))}
          />
        </div>
      </div>
    </div>
  )
}
