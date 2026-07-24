// The one shell all six roles share (challenge 05): same product, nav and
// permissions adapt to who you are. Includes the affordance legend (08) and the
// role/context switcher, including staff-with-a-personal-return.
import { useState } from 'react'
import { NavLink, Link, useLocation, Outlet } from 'react-router-dom'
import {
  Landmark,
  ChevronDown,
  HelpCircle,
  ArrowLeft,
  Briefcase,
  UserRound,
  X,
} from 'lucide-react'
import { ROLE_LABELS, useStore } from '../data/store'
import { FIELD_STATE_META } from '../lib/meta'
import { StateBadge } from './StateBadge'
import type { FieldState } from '../data/types'

function RoleSwitcher() {
  const { data, currentUser, setCurrentUserId, personalMode, setPersonalMode } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-sm hover:border-slate-300"
      >
        <span
          className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
          style={{ backgroundColor: currentUser.color }}
        >
          {currentUser.name
            .split(' ')
            .map((p) => p[0])
            .join('')}
        </span>
        <span className="hidden font-medium text-slate-700 sm:block">{currentUser.name}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="px-2 pb-1 pt-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Demo: switch who you are
          </div>
          {data.users.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                setCurrentUserId(u.id)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50 ${
                u.id === currentUser.id ? 'bg-indigo-50/60' : ''
              }`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: u.color }}
              >
                {u.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium text-slate-800">{u.name}</span>
                <span className="block truncate text-xs text-slate-400">
                  {u.roles.map((r) => ROLE_LABELS[r]).join(' + ')}
                </span>
              </span>
            </button>
          ))}
          {currentUser.personalReturnId && (
            <div className="mt-1 border-t border-slate-100 px-2 pb-1 pt-2">
              <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Your context</div>
              <div className="mt-1 flex gap-1 rounded-lg bg-slate-100 p-0.5">
                <button
                  onClick={() => {
                    setPersonalMode(false)
                    setOpen(false)
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${!personalMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
                >
                  <Briefcase className="h-3.5 w-3.5" /> Firm work
                </button>
                <button
                  onClick={() => {
                    setPersonalMode(true)
                    setOpen(false)
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${personalMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
                >
                  <UserRound className="h-3.5 w-3.5" /> My own return
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Legend() {
  const [open, setOpen] = useState(false)
  const states: FieldState[] = ['ai', 'verified', 'editable', 'approval', 'locked']
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        title="What the field styles mean"
        className="flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-500 hover:border-slate-300"
      >
        <HelpCircle className="h-3.5 w-3.5" /> Legend
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="flex items-center justify-between pb-1">
            <div className="text-sm font-semibold text-slate-800">One visual language, everywhere</div>
            <button onClick={() => setOpen(false)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2 pt-1">
            {states.map((s) => (
              <div key={s} className="flex items-start gap-2">
                <StateBadge state={s} />
                <p className="text-xs leading-snug text-slate-500">{FIELD_STATE_META[s].hint}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function Shell() {
  const { isStaff, personalMode, currentUser, journey } = useStore()
  const location = useLocation()

  const navItems = isStaff
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/returns', label: 'Returns' },
        { to: '/docs', label: 'Documents' },
      ]
    : [
        { to: '/home', label: 'Home' },
        { to: personalMode && currentUser.personalReturnId ? `/returns/${currentUser.personalReturnId}` : '/returns/ret-chen', label: 'My return' },
        { to: '/docs', label: 'My documents' },
      ]

  // Challenge 04: after cross-context navigation, one click gets you back.
  const backTo = [...journey].reverse().find((j) => j.path.split('?')[0] !== location.pathname)

  return (
    <div className="min-h-screen bg-slate-50">
      {personalMode && (
        <div className="flex items-center justify-center gap-2 bg-cyan-700 px-4 py-1.5 text-xs font-medium text-white">
          <UserRound className="h-3.5 w-3.5" />
          You’re viewing your own personal return as a client. Firm tools are hidden until you switch back.
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2 text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Landmark className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold tracking-tight">Ledgerline</span>
          </Link>
          <nav className="flex items-center gap-1">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Legend />
            <RoleSwitcher />
          </div>
        </div>
      </header>

      {backTo && (
        <div className="mx-auto max-w-6xl px-4 pt-3">
          <Link
            to={backTo.path}
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {backTo.label}
          </Link>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-5">
        <Outlet />
      </main>
    </div>
  )
}
