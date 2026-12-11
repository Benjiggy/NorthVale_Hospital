import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, HeartPulse, LayoutDashboard, Mail, MapPin, Phone, Sparkles } from 'lucide-react'
import { HOSPITAL } from '../data/hospital'
import { DEPARTMENTS } from '../data/jobs'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
const LINK = `inline-block rounded-sm py-1 text-sm text-white/70 transition-colors hover:text-white ${FOCUS}`
const HEADING = 'mb-4 font-display text-base font-semibold text-white'

export default function Footer() {
  const year = new Date().getFullYear()
  const phoneHref = HOSPITAL.phone
    ? `tel:${String(HOSPITAL.phone).replace(/[^+\d]/g, '')}`
    : undefined
  const emailHref = HOSPITAL.email ? `mailto:${HOSPITAL.email}` : undefined
  const shown = DEPARTMENTS.slice(0, 5)
  const remaining = DEPARTMENTS.length - shown.length

  const backToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <footer className="relative overflow-hidden bg-primary text-white/75">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 size-96 rounded-full bg-brand-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-white/5 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="col-span-2 md:col-span-4 lg:col-span-4">
          <Link
            to="/"
            className={`inline-flex items-center gap-3 rounded-xl ${FOCUS}`}
            aria-label={`${HOSPITAL.short} careers — home`}
          >
            <span
              className="grid size-10 place-items-center rounded-xl bg-brand-primary text-white"
              aria-hidden="true"
            >
              <HeartPulse size={20} strokeWidth={1.8} />
            </span>
            <span className="flex flex-col leading-tight">
              <strong className="text-sm font-bold text-white">{HOSPITAL.short}</strong>
              <small className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Careers
              </small>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
            {HOSPITAL.tagline} Serving our community since {HOSPITAL.founded}.
          </p>
          <p className="mt-3 max-w-xs text-xs leading-5 text-white/50">
            {HOSPITAL.name} is an equal opportunity employer. We welcome applicants of every background.
          </p>
        </div>

        <nav className="lg:col-span-2" aria-labelledby="footer-departments-heading">
          <h2 id="footer-departments-heading" className={HEADING}>
            Departments
          </h2>
          <ul>
            {shown.map((d) => (
              <li key={d.id}>
                <Link className={LINK} to={`/jobs?dept=${d.id}`}>
                  {d.name}
                </Link>
              </li>
            ))}
            {remaining > 0 && (
              <li>
                <Link className={`${LINK} inline-flex items-center gap-1 font-semibold text-white`} to="/departments">
                  All departments (+{remaining}) <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <nav className="lg:col-span-2" aria-labelledby="footer-candidates-heading">
          <h2 id="footer-candidates-heading" className={HEADING}>
            Candidates
          </h2>
          <ul>
            <li>
              <Link className={LINK} to="/jobs">
                Search jobs
              </Link>
            </li>
            <li>
              <Link className={LINK} to="/apply">
                Apply online
              </Link>
            </li>
            <li>
              <Link className={LINK} to="/departments">
                Explore departments
              </Link>
            </li>
            <li>
              <Link className={LINK} to="/contact">
                Talk to a recruiter
              </Link>
            </li>
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-1 lg:col-span-2">
          <h2 className={HEADING}>Contact</h2>
          <ul className="space-y-3 text-sm text-white/70">
            {HOSPITAL.address && (
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-1 shrink-0 text-brand-soft" aria-hidden="true" />
                <address className="not-italic leading-6">{HOSPITAL.address}</address>
              </li>
            )}
            {HOSPITAL.phone && (
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="mt-1 shrink-0 text-brand-soft" aria-hidden="true" />
                <a href={phoneHref} className={`rounded-sm leading-6 transition-colors hover:text-white ${FOCUS}`}>
                  {HOSPITAL.phone}
                </a>
              </li>
            )}
            {HOSPITAL.email && (
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="mt-1 shrink-0 text-brand-soft" aria-hidden="true" />
                <a href={emailHref} className={`break-words rounded-sm leading-6 transition-colors hover:text-white ${FOCUS}`}>
                  {HOSPITAL.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <nav className="col-span-2 md:col-span-1 lg:col-span-2" aria-labelledby="footer-tools-heading">
          <h2 id="footer-tools-heading" className={HEADING}>
            Recruiter tools
          </h2>
          <ul>
            <li>
              <Link className={`${LINK} inline-flex items-center gap-1.5`} to="/ai-studio">
                <Sparkles size={13} aria-hidden="true" /> AI Image Studio
              </Link>
            </li>
            <li>
              <Link className={`${LINK} inline-flex items-center gap-1.5`} to="/applications">
                <LayoutDashboard size={13} aria-hidden="true" /> Dashboard
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-3 border-t border-white/10 px-4 py-5 text-xs text-white/50 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <span>
          © {year} {HOSPITAL.name}. All rights reserved.
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>Some imagery on this site is AI-generated.</span>
          <button
            type="button"
            onClick={backToTop}
            className={`inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-semibold text-white/70 transition-colors hover:border-white/30 hover:text-white ${FOCUS}`}
          >
            Back to top <ArrowUp size={12} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
