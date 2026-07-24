// All app state lives here: the seeded dataset + the current user + a small
// "journey" stack for context-preserving navigation (challenge 04).
// No persistence by design — refresh resets to seed data.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { AppData, FieldState, Role, User } from './types'
import { buildSeed } from './seed'

export interface JourneyEntry {
  path: string
  label: string
}

interface Store {
  data: AppData
  currentUser: User
  setCurrentUserId: (id: string) => void
  /** true when the signed-in user is firm staff */
  isStaff: boolean
  /** challenge 05: staff member viewing their own personal return acts as a client */
  personalMode: boolean
  setPersonalMode: (v: boolean) => void
  onboarded: boolean
  setOnboarded: (v: boolean) => void

  verifyField: (fieldId: string, by: string) => void
  correctField: (fieldId: string, value: string, by: string) => void
  approveField: (fieldId: string, by: string) => void
  setFieldValue: (fieldId: string, value: string, by: string) => void
  sendMessage: (threadId: string, body: string, visibility: 'client' | 'internal', authorId: string) => void
  resolveThread: (threadId: string) => void
  completeTask: (taskId: string) => void

  journey: JourneyEntry[]
  pushJourney: (e: JourneyEntry) => void
  popJourney: () => JourneyEntry | undefined
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => buildSeed())
  const [currentUserId, setCurrentUserId] = useState('u-dana')
  const [personalMode, setPersonalMode] = useState(false)
  const [onboarded, setOnboarded] = useState(false)
  const [journey, setJourney] = useState<JourneyEntry[]>([])

  const currentUser = data.users.find((u) => u.id === currentUserId)!

  const patchField = (fieldId: string, patch: Partial<{ value: string; state: FieldState }>, entry: { by: string; action: string }) => {
    setData((d) => ({
      ...d,
      fields: d.fields.map((f) =>
        f.id === fieldId
          ? { ...f, ...patch, history: [...f.history, { at: new Date().toISOString(), ...entry }] }
          : f,
      ),
    }))
  }

  const store: Store = useMemo(
    () => ({
      data,
      currentUser,
      setCurrentUserId: (id) => {
        setCurrentUserId(id)
        setPersonalMode(false)
      },
      isStaff: currentUser.firmSide && !personalMode,
      personalMode,
      setPersonalMode,
      onboarded,
      setOnboarded,

      verifyField: (fieldId, by) => patchField(fieldId, { state: 'verified' }, { by, action: 'Verified against source' }),
      correctField: (fieldId, value, by) =>
        patchField(fieldId, { value, state: 'verified' }, { by, action: `Corrected AI value to ${value}` }),
      approveField: (fieldId, by) => patchField(fieldId, { state: 'verified' }, { by, action: 'Approved' }),
      setFieldValue: (fieldId, value, by) => patchField(fieldId, { value }, { by, action: `Edited to ${value}` }),

      sendMessage: (threadId, body, visibility, authorId) =>
        setData((d) => ({
          ...d,
          threads: d.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { id: `m-${Date.now()}`, authorId, at: new Date().toISOString(), body, visibility },
                  ],
                }
              : t,
          ),
        })),
      resolveThread: (threadId) =>
        setData((d) => ({
          ...d,
          threads: d.threads.map((t) => (t.id === threadId ? { ...t, resolved: true } : t)),
        })),
      completeTask: (taskId) =>
        setData((d) => ({
          ...d,
          tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, status: 'done' } : t)),
        })),

      journey,
      pushJourney: (e) => setJourney((j) => [...j.filter((x) => x.path !== e.path), e].slice(-5)),
      popJourney: () => {
        const last = journey[journey.length - 1]
        setJourney((j) => j.slice(0, -1))
        return last
      },
    }),
    [data, currentUser, personalMode, onboarded, journey],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}

export const ROLE_LABELS: Record<Role, string> = {
  client: 'Client',
  business_owner: 'Business owner',
  preparer: 'Preparer',
  reviewer: 'Reviewer',
  admin: 'Firm admin',
  seasonal: 'Seasonal staff',
}
