import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, HeartPulse, LayoutDashboard, Menu, Sparkles, X } from 'lucide-react'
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
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const toggleRef = useRef(null)

  // Close on route change (covers link clicks and browser back/forward).
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // A subtle border/shadow once the page starts scrolling keeps the header
  // visually separated from content without being heavy at rest.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close automatically if viewport crosses into desktop (lg: 1024px) to prevent stuck scroll lock.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => {
      if (e.matches) setOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Escape to close (returning focus to toggle) + body scroll lock while open.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 supports-[backdrop-filter:blur(0px)]:bg-base/85 ${
        scrolled
          ? 'border-primary/10 bg-base/90 shadow-[0_1px_18px_rgba(14,74,87,0.07)]'
          : 'border-transparent bg-base/70'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          aria-label={`${HOSPITAL.short} careers — home`}
          className={`inline-flex shrink-0 items-center gap-3 rounded-xl text-primary ${FOCUS}`}
        >
          <span
            className="grid size-10 place-items-center rounded-xl bg-brand-primary text-white shadow-sm"
            aria-hidden="true"
          >
            <HeartPulse size={21} strokeWidth={1.8} />
          </span>
          <span className="flex flex-col leading-tight">
            <strong className="text-sm font-bold tracking-tight">{HOSPITAL.short}</strong>
            <small className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Careers
            </small>
          </span>
        </Link>

        {open && (
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="overlay-in fixed inset-x-0 bottom-0 top-[72px] z-40 cursor-default bg-primary/25 backdrop-blur-[2px] lg:hidden"
          />
        )}

        <nav
          id="primary-nav"
          aria-label="Main navigation"
          className={
            open
              ? 'menu-panel absolute inset-x-0 top-full z-50 flex max-h-[calc(100vh-72px)] flex-col items-stretch gap-1 overflow-y-auto border-b border-primary/10 bg-base px-4 pb-6 pt-3 shadow-xl sm:px-6'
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
                `rounded-lg px-3.5 py-2.5 text-sm transition-colors lg:py-2 ${FOCUS} ${
                  isActive
                    ? 'bg-accent font-semibold text-primary'
                    : 'font-medium text-slate-600 hover:bg-accent/70 hover:text-primary'
                }`
              }
            >
              {label}
            </NavLink>
          ))}

          {open && (
            <>
              <div className="mt-3 border-t border-primary/10 pt-3">
                <p className="px-3.5 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Recruiter tools
                </p>
                <Link
                  to="/ai-studio"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-accent hover:text-primary ${FOCUS}`}
                >
                  <Sparkles size={16} aria-hidden="true" /> AI Image Studio
                </Link>
                <Link
                  to="/applications"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-accent hover:text-primary ${FOCUS}`}
                >
                  <LayoutDashboard size={16} aria-hidden="true" /> Recruiter dashboard
                </Link>
              </div>

              <Link
                to="/apply"
                onClick={() => setOpen(false)}
                className={`mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:hidden ${FOCUS}`}
              >
                Apply now <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/apply"
            className={`hidden items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark sm:inline-flex ${FOCUS}`}
          >
            Apply now <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className={`grid size-10 shrink-0 place-items-center rounded-lg border text-primary transition-colors lg:hidden ${
              open
                ? 'border-primary/15 bg-accent'
                : 'border-primary/15 hover:bg-accent'
            } ${FOCUS}`}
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
