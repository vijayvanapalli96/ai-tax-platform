// Challenge 04: every object has a URL. These helpers are the single place that
// knows how to route to / label any linked object.
import type { AppData, LinkRef } from '../data/types'

export function linkTo(ref: LinkRef, data: AppData): string {
  switch (ref.type) {
    case 'return':
      return `/returns/${ref.id}`
    case 'document':
      return `/docs/${ref.id}`
    case 'thread':
      return `/threads/${ref.id}`
    case 'task': {
      const task = data.tasks.find((t) => t.id === ref.id)
      return task ? `/returns/${task.returnId}?task=${ref.id}` : '/'
    }
    case 'field': {
      const field = data.fields.find((f) => f.id === ref.id)
      return field ? `/returns/${field.returnId}/review?field=${ref.id}` : '/'
    }
  }
}

export function labelFor(ref: LinkRef, data: AppData): string {
  switch (ref.type) {
    case 'return':
      return data.returns.find((r) => r.id === ref.id)?.clientName ?? 'Return'
    case 'document':
      return data.documents.find((d) => d.id === ref.id)?.name ?? 'Document'
    case 'thread':
      return data.threads.find((t) => t.id === ref.id)?.subject ?? 'Thread'
    case 'task':
      return data.tasks.find((t) => t.id === ref.id)?.title ?? 'Task'
    case 'field':
      return data.fields.find((f) => f.id === ref.id)?.label ?? 'Field'
  }
}

export const LINK_TYPE_LABEL: Record<LinkRef['type'], string> = {
  return: 'Return',
  document: 'Document',
  thread: 'Conversation',
  task: 'Task',
  field: 'Return field',
}
