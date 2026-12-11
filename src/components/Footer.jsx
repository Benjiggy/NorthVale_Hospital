import { Link } from 'react-router-dom'
import { ArrowRight, HeartPulse, Mail, MapPin, Phone } from 'lucide-react'
import { HOSPITAL } from '../data/hospital'
import { DEPARTMENTS } from '../data/jobs'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'
const LINK = `inline-block rounded-sm py-1 text-sm text-slate-600 transition-colors hover:text-brand-primary ${FOCUS}`
const HEADING = 'mb-3 font-display text-lg font-semibold text-primary'

export default function Footer() {
  const year = new Date().getFullYear()
  const phoneHref = HOSPITAL.phone
    ? `tel:${String(HOSPITAL.phone).replace(/[^+\d]/g, '')}`
    : undefined
  const emailHref = HOSPITAL.email ? `mailto:${HOSPITAL.email}` : undefined
  const shown = DEPARTMENTS.slice(0, 6)
  const remaining = DEPARTMENTS.length - shown.length

  return (
    <footer className="border-t border-primary/10 bg-base text-primary">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <Link
            to="/"
            className={`inline-flex items-center gap-3 rounded-xl ${FOCUS}`}
            aria-label={`${HOSPITAL.short} careers — home`}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-primary text-white" aria-hidden="true">
              <HeartPulse size={20} strokeWidth={1.8} />
            </span>
            <span className="flex flex-col leading-tight">
              <strong className="text-sm font-bold">{HOSPITAL.short}</strong>
              <small className="mt-0.5 text-xs font-medium tracking-wide text-slate-500">CAREERS</small>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">
            {HOSPITAL.tagline} Serving our community since {HOSPITAL.founded}.
          </p>
          <p className="mt-3 max-w-xs text-xs leading-5 text-slate-500">
            {HOSPITAL.name} is an equal opportunity employer. We welcome applicants of every background.
          </p>
        </div>

        <nav aria-labelledby="footer-departments-heading">
          <h2 id="footer-departments-heading" className={HEADING}>
            Departments
          </h2>
          <ul className="space-y-1">
            {shown.map((d) => (
              <li key={d.id}>
                <Link className={LINK} to={`/jobs?dept=${d.id}`}>
                  {d.name}
                </Link>
              </li>
            ))}
            {remaining > 0 && (
              <li>
                <Link className={`${LINK} inline-flex items-center gap-1 font-semibold text-primary`} to="/departments">
                  All departments (+{remaining}) <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <nav aria-labelledby="footer-candidates-heading">
          <h2 id="footer-candidates-heading" className={HEADING}>
            Candidates
          </h2>
          <ul className="space-y-1">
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

        <div className="col-span-2 md:col-span-1">
          <h2 className={HEADING}>Contact</h2>
          <ul className="space-y-3 text-sm text-slate-600">
            {HOSPITAL.address && (
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-1 shrink-0 text-brand-primary" aria-hidden="true" />
                <address className="not-italic leading-6">{HOSPITAL.address}</address>
              </li>
            )}
            {HOSPITAL.phone && (
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="mt-1 shrink-0 text-brand-primary" aria-hidden="true" />
                <a href={phoneHref} className={`whitespace-nowrap rounded-sm leading-6 transition-colors hover:text-brand-primary ${FOCUS}`}>
                  {HOSPITAL.phone}
                </a>
              </li>
            )}
            {HOSPITAL.email && (
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="mt-1 shrink-0 text-brand-primary" aria-hidden="true" />
                <a href={emailHref} className={`break-words rounded-sm leading-6 transition-colors hover:text-brand-primary ${FOCUS}`}>
                  {HOSPITAL.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-primary/10 px-4 py-5 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <span>
          © {year} {HOSPITAL.name}. All rights reserved.
        </span>
        <span>Some imagery on this site is AI-generated.</span>
      </div>
    </footer>
  )
}