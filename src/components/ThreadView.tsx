// Challenge 02: conversations attached to objects, never a generic inbox.
// Internal notes render with a distinct treatment and are filtered out entirely
// for clients — permissions you can SEE.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EyeOff, Send, CheckCircle2, CornerUpRight } from 'lucide-react'
import type { Thread } from '../data/types'
import { useStore } from '../data/store'
import { LINK_TYPE_LABEL, labelFor, linkTo } from '../lib/links'

export function ThreadView({ thread, showLinks = true }: { thread: Thread; showLinks?: boolean }) {
  const { data, currentUser, isStaff, sendMessage, resolveThread } = useStore()
  const [draft, setDraft] = useState('')
  const [visibility, setVisibility] = useState<'client' | 'internal'>('client')

  const visible = thread.messages.filter((m) => isStaff || m.visibility === 'client')
  const waitingOn = data.users.find((u) => u.id === thread.waitingOnId)

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
        <div className="text-sm font-semibold text-slate-800">{thread.subject}</div>
        {thread.resolved ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3 w-3" /> Resolved
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
            <CornerUpRight className="h-3 w-3" /> Waiting on {waitingOn?.id === currentUser.id ? 'you' : waitingOn?.name}
          </span>
        )}
        {isStaff && !thread.resolved && (
          <button
            onClick={() => resolveThread(thread.id)}
            className="ml-auto text-xs font-medium text-slate-400 hover:text-emerald-600"
          >
            Mark resolved
          </button>
        )}
      </div>

      {showLinks && thread.linked.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 px-4 py-2">
          {thread.linked.map((ref) => (
            <Link
              key={`${ref.type}-${ref.id}`}
              to={linkTo(ref, data)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
            >
              {LINK_TYPE_LABEL[ref.type]}: {labelFor(ref, data)}
            </Link>
          ))}
        </div>
      )}

      <div className="space-y-3 px-4 py-3">
        {visible.map((m) => {
          const author = data.users.find((u) => u.id === m.authorId)
          const internal = m.visibility === 'internal'
          return (
            <div
              key={m.id}
              className={`rounded-lg px-3 py-2 text-sm ${
                internal
                  ? 'border border-dashed border-amber-300 bg-amber-50/60'
                  : 'border border-slate-100 bg-slate-50'
              }`}
            >
              <div className="mb-1 flex items-center gap-2 text-xs">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: author?.color }}
                >
                  {author?.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </span>
                <span className="font-medium text-slate-700">{author?.name}</span>
                <span className="text-slate-400">
                  {new Date(m.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                {internal && (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-700">
                    <EyeOff className="h-3 w-3" /> Internal — client can’t see this
                  </span>
                )}
              </div>
              <p className="text-slate-700">{m.body}</p>
            </div>
          )
        })}
        {visible.length === 0 && <p className="text-sm text-slate-400">No messages yet.</p>}
      </div>

      <div className="border-t border-slate-100 px-4 py-3">
        <div className="flex items-start gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder={
              isStaff && visibility === 'internal' ? 'Write an internal note…' : `Message ${isStaff ? 'the client' : 'your preparer'}…`
            }
            className={`flex-1 resize-none rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              isStaff && visibility === 'internal'
                ? 'border-amber-300 bg-amber-50/50 focus:ring-amber-200'
                : 'border-slate-200 focus:ring-indigo-200'
            }`}
          />
          <button
            onClick={() => {
              if (!draft.trim()) return
              sendMessage(thread.id, draft.trim(), isStaff ? visibility : 'client', currentUser.id)
              setDraft('')
            }}
            className="rounded-lg bg-indigo-600 p-2.5 text-white hover:bg-indigo-700"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        {isStaff && (
          <div className="mt-2 flex items-center gap-3 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                checked={visibility === 'client'}
                onChange={() => setVisibility('client')}
                className="accent-indigo-600"
              />
              <span className="text-slate-600">Visible to client</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                checked={visibility === 'internal'}
                onChange={() => setVisibility('internal')}
                className="accent-amber-600"
              />
              <span className="inline-flex items-center gap-1 text-amber-700">
                <EyeOff className="h-3 w-3" /> Internal note
              </span>
            </label>
          </div>
        )}
      </div>
    </div>
  )
}
