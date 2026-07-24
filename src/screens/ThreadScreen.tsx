import { useParams } from 'react-router-dom'
import { useStore } from '../data/store'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ThreadView } from '../components/ThreadView'
import { ConnectedRail } from '../components/ConnectedRail'

export function ThreadScreen() {
  const { id } = useParams()
  const { data, isStaff } = useStore()
  const thread = data.threads.find((t) => t.id === id)
  if (!thread) return <p className="text-slate-500">Conversation not found.</p>
  const ret = data.returns.find((r) => r.id === thread.returnId)

  return (
    <div>
      <Breadcrumbs
        items={[
          isStaff ? { label: 'Dashboard', to: '/dashboard' } : { label: 'Home', to: '/home' },
          ...(ret ? [{ label: ret.clientName, to: `/returns/${ret.id}` }] : []),
          { label: thread.subject },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <ThreadView thread={thread} />
        <ConnectedRail refs={thread.linked} />
      </div>
    </div>
  )
}
