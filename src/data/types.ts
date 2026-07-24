// The whole app hangs off this small object model. Every challenge is a view into it.

export type Role =
  | 'client'
  | 'business_owner'
  | 'preparer'
  | 'reviewer'
  | 'admin'
  | 'seasonal'

export interface User {
  id: string
  name: string
  roles: Role[]
  firmSide: boolean
  /** A firm employee who also has a personal return in the system (challenge 05 edge case) */
  personalReturnId?: string
  color: string
}

/** Challenge 08: the five field states that drive the entire affordance system */
export type FieldState = 'ai' | 'verified' | 'editable' | 'approval' | 'locked'

export interface Region {
  page: number
  /** percentage coordinates within the rendered document */
  x: number
  y: number
  w: number
  h: number
}

export interface Extraction {
  docId: string
  region: Region
  rawText: string
  /** e.g. "Sum of Box 1 across both W-2s" — the transformation from source to field */
  transformation?: string
  confidence: number // 0..1
  rationale: string
  uncertainty?: string
}

export interface ReturnField {
  id: string
  returnId: string
  form: string
  line: string
  label: string
  value: string
  state: FieldState
  extraction?: Extraction
  lockedReason?: string
  history: { at: string; by: string; action: string }[]
}

export type Stage =
  | 'intake'
  | 'documents'
  | 'preparation'
  | 'review'
  | 'approval'
  | 'filing'
  | 'complete'

export type LinkType = 'return' | 'document' | 'field' | 'task' | 'thread'
export interface LinkRef {
  type: LinkType
  id: string
}

export interface Blocker {
  id: string
  label: string
  ownerId: string
  linked?: LinkRef
}

export interface TaxReturn {
  id: string
  clientId: string
  clientName: string
  year: number
  formType: string
  stage: Stage
  substep?: string
  preparerId: string
  reviewerId?: string
  dueDate: string // ISO date
  blockers: Blocker[]
  fieldIds: string[]
}

export type DocKind =
  | 'W-2'
  | '1099-INT'
  | '1099-DIV'
  | '1099-NEC'
  | '1098'
  | 'K-1'
  | 'Receipt'
  | 'Prior Return'

export type DocStatus = 'processed' | 'needs_review' | 'processing' | 'requested'

export interface TaxDocument {
  id: string
  returnId: string
  name: string
  kind: DocKind
  issuer: string
  uploadedAt: string
  uploadedById: string
  status: DocStatus
  pages: number
}

export type TaskStatus = 'open' | 'in_progress' | 'waiting_client' | 'done'

export interface Task {
  id: string
  returnId: string
  title: string
  ownerId: string
  due: string
  status: TaskStatus
  linked: LinkRef[]
}

export interface Message {
  id: string
  authorId: string
  at: string
  body: string
  /** Challenge 02: internal firm notes vs client-visible messages */
  visibility: 'client' | 'internal'
}

export interface Thread {
  id: string
  returnId: string
  subject: string
  linked: LinkRef[]
  waitingOnId: string
  resolved: boolean
  messages: Message[]
}

export interface AppData {
  users: User[]
  returns: TaxReturn[]
  fields: ReturnField[]
  documents: TaxDocument[]
  tasks: Task[]
  threads: Thread[]
}
