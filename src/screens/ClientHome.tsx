// Challenge 03: a first-time client knows their next action within 10 seconds.
// One primary CTA, a three-step checklist, everything else deferred. Once
// onboarding completes the page relaxes into the ongoing status view.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Upload, ListChecks, PartyPopper, Check, ArrowRight, FileText, MessageSquare } from 'lucide-react'
import { useStore } from '../data/store'
import { StatusPipeline } from '../components/StatusPipeline'
import { ThreadView } from '../components/ThreadView'
import { TASK_STATUS_META, dueLabel } from '../lib/meta'

export function ClientHome() {
  const { data, currentUser, onboarded, setOnboarded, completeTask, personalMode } = useStore()
  const [steps, setSteps] = useState([false, false, false])

  const myReturn = useMemo(() => {
    if (personalMode && currentUser.personalReturnId)
      return data.returns.find((r) => r.id === currentUser.personalReturnId)!
    return data.returns.find((r) => r.clientId === currentUser.id) ?? data.returns[0]
  }, [data.returns, currentUser, personalMode])

  const myTasks = data.tasks.filter((t) => t.returnId === myReturn.id && t.status === 'waiting_client')
  const myThreads = data.threads.filter(
    (t) => t.returnId === myReturn.id && !t.resolved && t.messages.some((m) => m.visibility === 'client'),
  )
  const myDocs = data.documents.filter((d) => d.returnId === myReturn.id)

  if (!onboarded) {
    const stepMeta = [
      {
        icon: Upload,
        title: 'Upload your tax documents',
        desc: 'W-2s, 1099s, mortgage statements — photos are fine. We read them for you.',
        cta: 'Upload documents',
      },
      {
        icon: ListChecks,
        title: 'Answer 4 quick questions',
        desc: 'Filing status, dependents, address changes. Takes about a minute.',
        cta: 'Start questions',
      },
      {
        icon: PartyPopper,
        title: 'We take it from there',
        desc: 'Your preparer builds the return and messages you if anything is unclear.',
        cta: 'Got it',
      },
    ]
    const done = steps.filter(Boolean).length
    const next = steps.findIndex((s) => !s)

    return (
      <div className="mx-auto max-w-2xl pt-6">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {currentUser.name.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-slate-500">
          Your 2025 return takes three steps. First one takes two minutes.
        </p>

        <div className="mt-4 h-1.5 w-full rounded-full bg-slate-200">
          <div
            className="h-1.5 rounded-full bg-indigo-600 transition-all"
            style={{ width: `${(done / 3) * 100}%` }}
          />
        </div>
        <div className="mt-1 text-xs text-slate-400">{done} of 3 done</div>

        <div className="mt-4 space-y-3">
          {stepMeta.map((s, i) => {
            const isDone = steps[i]
            const isNext = i === next
            return (
              <div
                key={i}
                className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                  isNext
                    ? 'border-indigo-300 bg-white shadow-md ring-2 ring-indigo-100'
                    : 'border-slate-200 bg-white/60'
                } ${isDone ? 'opacity-70' : ''}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    isDone ? 'bg-emerald-500 text-white' : isNext ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-800">{s.title}</div>
                  <div className="text-sm text-slate-500">{s.desc}</div>
                </div>
                {isNext && (
                  <button
                    onClick={() => {
                      const nextSteps = steps.map((v, j) => (j === i ? true : v))
                      setSteps(nextSteps)
                      if (nextSteps.every(Boolean)) setOnboarded(true)
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    {s.cta} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">
          Questions at any point? Your preparer {data.users.find((u) => u.id === myReturn.preparerId)?.name} is one
          message away — the button is always in the top right once you’re in.
        </p>
        <p className="mt-2 text-center text-[11px] text-slate-300">
          (Demo note: the buttons simulate completing each step so you can see the post-onboarding home.)
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hi {currentUser.name.split(' ')[0]} — here’s where things stand</h1>
          <p className="text-sm text-slate-500">{myReturn.clientName} · {myReturn.year} {myReturn.formType}</p>
        </div>

        <StatusPipeline ret={myReturn} audience="client" />

        {myTasks.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="text-sm font-semibold text-amber-900">We need something from you</div>
            <div className="mt-2 space-y-2">
              {myTasks.map((t) => {
                const due = dueLabel(t.due)
                return (
                  <div key={t.id} className="flex items-center gap-3 rounded-lg border border-amber-200 bg-white px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-800">{t.title}</div>
                      <div className="text-xs text-slate-400">{due.text} · {TASK_STATUS_META[t.status].label}</div>
                    </div>
                    <button
                      onClick={() => completeTask(t.id)}
                      className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                      Mark done
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {myThreads.map((t) => (
          <ThreadView key={t.id} thread={t} />
        ))}
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Your documents</span>
            <Link to="/docs" className="text-xs font-medium text-indigo-600 hover:underline">
              See all
            </Link>
          </div>
          <div className="space-y-1">
            {myDocs.slice(0, 5).map((d) => (
              <Link
                key={d.id}
                to={`/docs/${d.id}`}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-indigo-50/60"
              >
                <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">{d.name}</span>
              </Link>
            ))}
            {myDocs.length === 0 && <p className="px-2 py-1 text-sm text-slate-400">Nothing uploaded yet.</p>}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-500">
          <MessageSquare className="mb-1 h-4 w-4 text-slate-400" />
          Your preparer is <span className="font-medium text-slate-700">{data.users.find((u) => u.id === myReturn.preparerId)?.name}</span>.
          Reply on any conversation and it lands directly on their task list — no email needed.
        </div>
      </div>
    </div>
  )
}
