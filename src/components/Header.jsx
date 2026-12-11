import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, HeartPulse, Menu, Search, X } from 'lucide-react'
import { HOSPITAL } from '../data/hospital'

const LINKS = [
  ['/', 'Home'],
  ['/jobs', 'Open roles'],
  ['/departments', 'Departments'],
  ['/contact', 'Contact'],
]

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'

export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Close on route change — the link onClick handles user clicks, but the
  // browser back/forward buttons don't fire onClick. This covers both.
  useEffect(() => { setOpen(false) }, [location.pathname])

  // Escape to close, body scroll lock while open.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-primary/10 bg-base backdrop-blur-md supports-[backdrop-filter:blur(0px)]:bg-base/85">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          aria-label={`${HOSPITAL.short} careers — home`}
          className={`inline-flex shrink-0 items-center gap-3 text-primary ${FOCUS}`}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-brand-primary text-white" aria-hidden="true">
            <HeartPulse size={21} strokeWidth={1.8} />
          </span>
          <span className="flex flex-col leading-tight">
            <strong className="text-sm font-bold tracking-tight">{HOSPITAL.short}</strong>
            <small className="mt-0.5 text-xs font-medium tracking-wide text-slate-500">
              CAREERS
            </small>
          </span>
        </Link>

        <nav
          id="primary-nav"
          aria-label="Main navigation"
          className={
            open
              ? 'absolute inset-x-0 top-full flex max-h-[calc(100vh-72px)] flex-col items-stretch gap-1 overflow-y-auto border-b border-primary/10 bg-base px-4 pb-5 pt-3 shadow-lg sm:px-6'
              : 'hidden lg:static lg:flex lg:max-h-none lg:flex-1 lg:flex-row lg:items-center lg:justify-center lg:gap-1 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none'
          }
        >
          {LINKS.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:py-2 ${FOCUS} ${
                  isActive
                    ? 'bg-accent text-primary'
                    : 'text-slate-600 hover:bg-accent hover:text-primary'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/jobs"
            aria-label="Search jobs"
            className={`inline-flex size-10 items-center justify-center rounded-full bg-brand-primary text-white transition-colors hover:bg-brand-dark sm:hidden ${FOCUS}`}
          >
            <Search size={17} aria-hidden="true" />
          </Link>
          <Link
            to="/jobs"
            className={`hidden items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:inline-flex ${FOCUS}`}
          >
            Search jobs <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={`grid size-10 shrink-0 place-items-center rounded-lg border border-primary/15 text-primary transition-colors hover:bg-accent lg:hidden ${FOCUS}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}