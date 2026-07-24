// Challenge 01: the traceability core. Return fields on the left, the source
// document on the right with the exact region highlighted, the transformation
// spelled out between them. Selection lives in the URL (?field=) so any field
// is deep-linkable (challenge 04).
import { useEffect, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FileSearch, ExternalLink } from 'lucide-react'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FieldRow } from '../components/FieldRow'
import { FakeDoc } from '../components/FakeDoc'
import { confidenceTone } from '../lib/meta'

export function ReturnReview() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const { data, pushJourney } = useStore()

  const ret = data.returns.find((r) => r.id === id)
  const fields = data.fields.filter((f) => f.returnId === id)
  const selectedId = params.get('field') ?? fields.find((f) => f.extraction)?.id
  const selected = fields.find((f) => f.id === selectedId)
  const doc = selected?.extraction ? data.documents.find((d) => d.id === selected.extraction!.docId) : undefined

  useEffect(() => {
    if (ret) pushJourney({ path: `/returns/${ret.id}/review`, label: `Review — ${ret.clientName}` })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ret?.id])

  const grouped = useMemo(() => {
    const m = new Map<string, typeof fields>()
    for (const f of fields) {
      const list = m.get(f.form) ?? []
      list.push(f)
      m.set(f.form, list)
    }
    return [...m.entries()]
  }, [fields])

  if (!ret) return <p className="text-slate-500">Return not found.</p>

  if (fields.length === 0)
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Returns', to: '/returns' },
            { label: ret.clientName, to: `/returns/${ret.id}` },
            { label: 'Review' },
          ]}
        />
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileSearch className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">
            This demo return has no field-level data.{' '}
            <Link to="/returns/ret-chen/review" className="font-medium text-indigo-600 hover:underline">
              Open the Chen return
            </Link>{' '}
            to see the full traceability experience.
          </p>
        </div>
      </div>
    )

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Returns', to: '/returns' },
          { label: ret.clientName, to: `/returns/${ret.id}` },
          { label: 'Review' },
        ]}
      />
      <h1 className="text-xl font-bold text-slate-900">Return review</h1>
      <p className="text-sm text-slate-500">
        Every value shows where it came from. Click a value for the AI’s explanation, or the arrow to pin its source
        document on the right.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {grouped.map(([form, list]) => (
            <div key={form}>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Form {form}</div>
              <div className="space-y-1.5">
                {list.map((f) => (
                  <FieldRow
                    key={f.id}
                    field={f}
                    highlighted={f.id === selectedId}
                    onInspect={(fld) => setParams({ field: fld.id })}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:sticky lg:top-16 lg:self-start">
          {selected?.extraction && doc ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-800">{doc.name}</div>
                  <div className="text-xs text-slate-400">
                    Source for “{selected.label}” · page {selected.extraction.region.page}
                  </div>
                </div>
                <Link
                  to={`/docs/${doc.id}?field=${selected.id}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                >
                  Open full <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
              <FakeDoc doc={doc} highlight={selected.extraction.region} degraded={doc.status === 'needs_review'} />
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-slate-500">
                    Read <span className="font-mono font-semibold text-slate-800">“{selected.extraction.rawText}”</span>
                  </span>
                  <span className={`text-xs font-semibold ${confidenceTone(selected.extraction.confidence).text}`}>
                    {Math.round(selected.extraction.confidence * 100)}% confident
                  </span>
                </div>
                {selected.extraction.transformation && (
                  <div className="mt-1.5 border-t border-slate-200 pt-1.5 text-xs text-slate-500">
                    <span className="font-medium text-slate-600">Then:</span> {selected.extraction.transformation}
                  </div>
                )}
                <div className="mt-1.5 flex items-baseline justify-between border-t border-slate-200 pt-1.5">
                  <span className="text-xs text-slate-500">Value on the return</span>
                  <span className="font-semibold text-slate-900">{selected.value}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-400">
              <FileSearch className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              Select a field with a source to see the document side-by-side.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
