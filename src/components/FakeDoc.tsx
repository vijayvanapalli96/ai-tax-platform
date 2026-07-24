// Fake source documents rendered as HTML "paper" so traceability highlights can
// point at an exact region. No OCR anywhere — layouts and values are hardcoded,
// which is exactly what the case study asks for.
import type { Region, TaxDocument } from '../data/types'

interface Box {
  x: number
  y: number
  w: number
  h: number
  label: string
  value: string
}

function hash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function money(seed: number, max = 90000): string {
  return (seed % max).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

const HERO_VALUES: Record<string, Record<string, string>> = {
  'doc-w2-northwind': { box1: '84,200.00', box2: '13,470.00', ein: '91-1234567', emp: 'Northwind Software Inc.' },
  'doc-w2-harbor': { box1: '44,250.00', box2: '5,442.00', ein: '91-7654321', emp: 'Harbor Health Clinic LLC' },
}

function boxesFor(doc: TaxDocument): { title: string; boxes: Box[] } {
  const seed = hash(doc.id)
  switch (doc.kind) {
    case 'W-2': {
      const v = HERO_VALUES[doc.id] ?? { box1: money(seed), box2: money(seed >> 2, 20000), ein: '9X-XXXXXXX', emp: doc.issuer }
      return {
        title: 'Form W-2 · Wage and Tax Statement · 2025',
        boxes: [
          { x: 6, y: 14, w: 42, h: 12, label: "c  Employer's name, address", value: v.emp },
          { x: 6, y: 28, w: 42, h: 7, label: 'b  Employer EIN', value: v.ein },
          { x: 52, y: 22, w: 22, h: 7, label: '1  Wages, tips, other comp.', value: v.box1 },
          { x: 52, y: 32, w: 22, h: 7, label: '2  Federal income tax withheld', value: v.box2 },
          { x: 52, y: 42, w: 22, h: 7, label: '3  Social security wages', value: v.box1 },
          { x: 6, y: 40, w: 42, h: 12, label: "e  Employee's name, address", value: 'Sam Chen · 1420 Alder St' },
          { x: 52, y: 52, w: 22, h: 7, label: '17 State income tax', value: money(seed >> 3, 9000) },
        ],
      }
    }
    case '1099-INT':
      return {
        title: 'Form 1099-INT · Interest Income · 2025',
        boxes: [
          { x: 6, y: 16, w: 44, h: 14, label: "PAYER'S name", value: doc.issuer },
          { x: 6, y: 34, w: 44, h: 12, label: "RECIPIENT'S name", value: 'Sam Chen' },
          { x: 55, y: 34, w: 20, h: 8, label: '1  Interest income', value: doc.id === 'doc-1099-first' ? '1,284.06' : money(seed, 4000) },
          { x: 55, y: 46, w: 20, h: 8, label: '4  Federal tax withheld', value: '0.00' },
        ],
      }
    case '1098':
      return {
        title: 'Form 1098 · Mortgage Interest Statement · 2025',
        boxes: [
          { x: 6, y: 16, w: 44, h: 14, label: "RECIPIENT'S/LENDER'S name", value: doc.issuer },
          { x: 55, y: 30, w: 20, h: 8, label: '1  Mortgage interest received', value: doc.id === 'doc-1098-mortgage' ? '11,730.44' : money(seed, 20000) },
          { x: 55, y: 42, w: 20, h: 8, label: '2  Outstanding principal', value: money(seed >> 1, 500000) },
          { x: 6, y: 34, w: 44, h: 12, label: "PAYER'S/BORROWER'S name", value: 'Sam & Riley Chen' },
        ],
      }
    case 'Receipt':
      return {
        title: 'Donation Receipt',
        boxes: [
          { x: 20, y: 14, w: 60, h: 10, label: '', value: doc.issuer },
          { x: 14, y: 30, w: 72, h: 8, label: 'Donor', value: 'Sam Chen' },
          { x: 14, y: 40, w: 72, h: 8, label: 'Date', value: 'November 12, 2025' },
          { x: 48, y: 52, w: 26, h: 9, label: 'Total contribution', value: '$2,4OO.00' },
          { x: 14, y: 66, w: 72, h: 12, label: '', value: 'No goods or services were provided in exchange for this contribution.' },
        ],
      }
    case 'K-1':
      return {
        title: 'Schedule K-1 (Form 1065) · 2025',
        boxes: [
          { x: 6, y: 16, w: 40, h: 12, label: "Partnership's name", value: doc.issuer },
          { x: 6, y: 32, w: 40, h: 12, label: "Partner's name", value: 'Sam Chen' },
          { x: 50, y: 44, w: 24, h: 8, label: '1  Ordinary business income', value: doc.id === 'doc-k1-chen' ? '23,110' : money(seed, 60000) },
          { x: 50, y: 56, w: 24, h: 8, label: '14 Self-employment earnings', value: money(seed >> 2, 40000) },
        ],
      }
    default:
      return {
        title: `${doc.kind} · 2025`,
        boxes: [
          { x: 6, y: 16, w: 44, h: 14, label: 'Issuer', value: doc.issuer },
          { x: 55, y: 34, w: 20, h: 8, label: '1  Amount', value: money(seed, 30000) },
        ],
      }
  }
}

export function FakeDoc({
  doc,
  highlight,
  degraded,
}: {
  doc: TaxDocument
  highlight?: Region
  degraded?: boolean
}) {
  const { title, boxes } = boxesFor(doc)
  return (
    <div
      className="relative mx-auto w-full max-w-xl select-none rounded-sm border border-slate-300 bg-white shadow-md"
      style={{ aspectRatio: '8.5 / 10', filter: degraded ? 'contrast(0.75) brightness(1.04) blur(0.4px)' : undefined }}
    >
      <div className="absolute inset-x-0 top-0 border-b border-slate-300 px-4 py-2 text-center text-[11px] font-bold tracking-wide text-slate-700">
        {title}
      </div>
      {boxes.map((b, i) => (
        <div
          key={i}
          className="absolute rounded-[2px] border border-slate-300 px-1.5 py-0.5"
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
        >
          {b.label && <div className="truncate text-[8px] leading-tight text-slate-400">{b.label}</div>}
          <div className="truncate font-mono text-[11px] font-semibold text-slate-800">{b.value}</div>
        </div>
      ))}
      {highlight && (
        <div
          className="absolute animate-pulse rounded border-2 border-violet-500 bg-violet-400/15 ring-4 ring-violet-300/30"
          style={{
            left: `${highlight.x - 1}%`,
            top: `${highlight.y - 1}%`,
            width: `${highlight.w + 2}%`,
            height: `${highlight.h + 2}%`,
          }}
        />
      )}
      <div className="absolute bottom-2 right-3 text-[9px] text-slate-300">Simulated document · not a real tax form</div>
    </div>
  )
}
