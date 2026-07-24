// Full-page document view. Arriving via a field link (?field=) highlights the
// exact region and offers one-click return to the review — context preserved.
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Hash } from 'lucide-react'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FakeDoc } from '../components/FakeDoc'
import { ConnectedRail } from '../components/ConnectedRail'
import { DOC_STATUS_META } from '../lib/meta'
import type { LinkRef } from '../data/types'

export function DocumentViewer() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { data, isStaff } = useStore()

  const doc = data.documents.find((d) => d.id === id)
  if (!doc) return <p className="text-slate-500">Document not found.</p>

  const ret = data.returns.find((r) => r.id === doc.returnId)
  const fieldId = params.get('field')
  const field = data.fields.find((f) => f.id === fieldId)
  const highlight = field?.extraction?.docId === doc.id ? field.extraction.region : undefined

  const relatedFields = data.fields.filter((f) => f.extraction?.docId === doc.id)
  const relatedThreads = data.threads.filter((t) => t.linked.some((l) => l.type === 'document' && l.id === doc.id))
  const rail: LinkRef[] = [
    ...(ret ? [{ type: 'return' as const, id: ret.id }] : []),
    ...relatedFields.map((f) => ({ type: 'field' as const, id: f.id })),
    ...relatedThreads.map((t) => ({ type: 'thread' as const, id: t.id })),
  ]
  const meta = DOC_STATUS_META[doc.status]

  return (
    <div>
      <Breadcrumbs
        items={[
          isStaff ? { label: 'Dashboard', to: '/dashboard' } : { label: 'Home', to: '/home' },
          { label: 'Documents', to: '/docs' },
          { label: doc.name },
        ]}
      />

      {field && (
        <Link
          to={`/returns/${field.returnId}/review?field=${field.id}`}
          className="mb-3 inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-800 hover:bg-violet-100"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            Showing the source for <span className="font-semibold">“{field.label}” = {field.value}</span> — back to
            review
          </span>
        </Link>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2 pb-3">
            <h1 className="text-lg font-bold text-slate-900">{doc.name}</h1>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.chip}`}>{meta.label}</span>
            <span className="text-xs text-slate-400">
              {doc.pages} page{doc.pages > 1 ? 's' : ''} · uploaded by{' '}
              {data.users.find((u) => u.id === doc.uploadedById)?.name ?? 'client'}
            </span>
          </div>
          <FakeDoc doc={doc} highlight={highlight} degraded={doc.status === 'needs_review'} />
          {doc.status === 'needs_review' && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              This scan came through low-quality, so extracted values from it carry lower confidence and need a human
              check.
            </p>
          )}
        </div>

        <div className="space-y-4">
          {relatedFields.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="pb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                Values read from this document
              </div>
              <div className="space-y-1">
                {relatedFields.map((f) => (
                  <Link
                    key={f.id}
                    to={`/docs/${doc.id}?field=${f.id}`}
                    className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-violet-50 ${
                      f.id === fieldId ? 'bg-violet-50 ring-1 ring-violet-200' : ''
                    }`}
                  >
                    <Hash className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                    <span className="min-w-0 flex-1 truncate text-slate-700">{f.label}</span>
                    <span className="shrink-0 font-semibold text-slate-800">{f.value}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <ConnectedRail refs={rail.filter((r) => r.type !== 'field')} />
        </div>
      </div>
    </div>
  )
}
