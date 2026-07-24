// Challenge 07: the dashboard ranks work by a transparent score instead of
// showing charts. Each factor contributes a human-readable reason chip.
import type { AppData, TaxReturn } from '../data/types'
import { daysUntil } from './meta'

export interface RankedReturn {
  ret: TaxReturn
  score: number
  reasons: string[]
}

export function rankReturns(data: AppData, forUserId?: string): RankedReturn[] {
  const ranked: RankedReturn[] = []
  for (const ret of data.returns) {
    if (ret.stage === 'complete') continue
    if (forUserId && ret.preparerId !== forUserId && ret.reviewerId !== forUserId) continue

    let score = 0
    const reasons: string[] = []

    const d = daysUntil(ret.dueDate)
    if (d < 0) {
      score += 100 + -d * 5
      reasons.push(`${-d}d overdue`)
    } else if (d <= 7) {
      score += 60 - d * 6
      reasons.push(d === 0 ? 'due today' : `due in ${d}d`)
    }

    const myBlockers = ret.blockers.filter((b) => !forUserId || b.ownerId === forUserId)
    if (myBlockers.length > 0) {
      score += 40 * myBlockers.length
      reasons.push(myBlockers.length === 1 ? 'blocked on you' : `${myBlockers.length} blockers on you`)
    } else if (ret.blockers.length > 0) {
      score += 10
      reasons.push('blocked on others')
    }

    const openTasks = data.tasks.filter((t) => t.returnId === ret.id && t.status !== 'done')
    const overdueTasks = openTasks.filter((t) => daysUntil(t.due) < 0)
    if (overdueTasks.length) {
      score += 25 * overdueTasks.length
      reasons.push(`${overdueTasks.length} overdue task${overdueTasks.length > 1 ? 's' : ''}`)
    }

    const waiting = data.threads.filter((t) => t.returnId === ret.id && !t.resolved)
    if (waiting.length) {
      score += 8 * waiting.length
      reasons.push(`${waiting.length} open thread${waiting.length > 1 ? 's' : ''}`)
    }

    if (ret.stage === 'review') {
      score += 15
      reasons.push('in review')
    }

    ranked.push({ ret, score, reasons })
  }
  return ranked.sort((a, b) => b.score - a.score)
}
