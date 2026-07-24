// Deterministic seeded generator: gives the app "hundreds of items" of volume so
// search, filtering, and prioritization are tested against scale, not demo rows.
// Deterministic on purpose — every reviewer sees the same data.
import type {
  Blocker,
  DocKind,
  DocStatus,
  Stage,
  TaxDocument,
  TaxReturn,
  Task,
  TaskStatus,
  Thread,
} from './types'

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let rand = mulberry32(20260723)
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]
const chance = (p: number) => rand() < p

const FIRST = ['Alex', 'Jordan', 'Maria', 'Priya', 'Tom', 'Grace', 'Omar', 'Nina', 'Carlos', 'Yuki', 'Sasha', 'David', 'Elena', 'Raj', 'Chloe', 'Ben', 'Fatima', 'Ivan', 'Lucy', 'Kwame']
const LAST = ['Rivera', 'Patel', 'Nguyen', 'Okafor', 'Silva', 'Brandt', 'Kaur', 'Moreno', 'Tanaka', 'Fischer', 'Adeyemi', 'Kowalski', 'Haddad', 'Lindqvist', 'Mbeki', 'Duran', 'Choi', 'Ferrari', 'Novak', 'Reyes']
const ISSUERS = ['Acme Corp', 'Bluepeak Financial', 'Cedar Grove Bank', 'Delta Staffing', 'Evergreen Partners', 'Foundry Labs', 'Granite Trust', 'Horizon Media', 'Ironwood LLC', 'Junction Retail']
const KINDS: DocKind[] = ['W-2', '1099-INT', '1099-DIV', '1099-NEC', '1098', 'K-1', 'Receipt', 'Prior Return']
const STAGES: Stage[] = ['intake', 'documents', 'preparation', 'review', 'approval', 'filing', 'complete']
const PREPARERS = ['u-dana', 'u-lee']
const TASK_TITLES = [
  'Verify extracted wages against W-2',
  'Chase missing brokerage statement',
  'Review depreciation schedule',
  'Confirm estimated payments made',
  'Reconcile K-1 basis worksheet',
  'Check state residency allocation',
  'Follow up on unsigned e-file authorization',
  'Re-run diagnostics after client edit',
]
const BLOCKER_LABELS = [
  'Waiting on client documents',
  'Low-confidence extraction needs verification',
  'Reviewer approval pending',
  'Client has not signed e-file authorization',
]

function isoDay(offsetDays: number): string {
  const d = new Date('2026-07-23T12:00:00')
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

export function generateVolume() {
  rand = mulberry32(20260723) // reset so every call (and StrictMode remount) yields identical data
  const returns: TaxReturn[] = []
  const documents: TaxDocument[] = []
  const tasks: Task[] = []
  const threads: Thread[] = []

  for (let i = 0; i < 38; i++) {
    const id = `ret-g${i}`
    const name = `${pick(FIRST)} ${pick(LAST)}`
    const stage = pick(STAGES)
    const blockers: Blocker[] = []
    const preparerId = pick(PREPARERS)
    if (stage !== 'complete' && chance(0.4)) {
      blockers.push({
        id: `bl-${id}`,
        label: pick(BLOCKER_LABELS),
        ownerId: chance(0.5) ? preparerId : 'u-rex',
      })
    }
    const ret: TaxReturn = {
      id,
      clientId: `client-g${i}`,
      clientName: name,
      year: 2025,
      formType: chance(0.75) ? '1040' : chance(0.5) ? '1120-S' : '1065',
      stage,
      preparerId,
      reviewerId: 'u-rex',
      dueDate: isoDay(Math.floor(rand() * 85) - 3), // a few overdue, most upcoming
      blockers,
      fieldIds: [],
    }
    returns.push(ret)

    const docCount = 4 + Math.floor(rand() * 6)
    for (let d = 0; d < docCount; d++) {
      const kind = pick(KINDS)
      const status: DocStatus = chance(0.72)
        ? 'processed'
        : chance(0.5)
          ? 'needs_review'
          : chance(0.5)
            ? 'processing'
            : 'requested'
      documents.push({
        id: `doc-g${i}-${d}`,
        returnId: id,
        name: `${kind} — ${pick(ISSUERS)}`,
        kind,
        issuer: pick(ISSUERS),
        uploadedAt: `2026-0${1 + Math.floor(rand() * 7)}-${String(1 + Math.floor(rand() * 28)).padStart(2, '0')}T10:00:00`,
        uploadedById: ret.clientId,
        status,
        pages: 1 + Math.floor(rand() * 3),
      })
    }

    const taskCount = Math.floor(rand() * 3)
    for (let t = 0; t < taskCount; t++) {
      const status: TaskStatus = chance(0.5) ? 'open' : chance(0.5) ? 'in_progress' : 'waiting_client'
      tasks.push({
        id: `task-g${i}-${t}`,
        returnId: id,
        title: pick(TASK_TITLES),
        ownerId: chance(0.7) ? preparerId : 'u-rex',
        due: isoDay(Math.floor(rand() * 21) - 4),
        status,
        linked: [{ type: 'return', id }],
      })
    }

    if (chance(0.3)) {
      threads.push({
        id: `th-g${i}`,
        returnId: id,
        subject: pick([
          'Question about a deduction',
          'Missing document follow-up',
          'Estimated payment confirmation',
          'Address change',
        ]),
        linked: [{ type: 'return', id }],
        waitingOnId: chance(0.5) ? ret.clientId : preparerId,
        resolved: chance(0.4),
        messages: [
          {
            id: `mg-${i}`,
            authorId: preparerId,
            at: '2026-07-18T09:00:00',
            body: 'Quick follow-up on the item above — let me know and I can finish this section.',
            visibility: 'client',
          },
        ],
      })
    }
  }

  return { returns, documents, tasks, threads }
}
