import { Link } from 'react-router-dom'
import { ArrowRight, HeartPulse, Home } from 'lucide-react'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-base">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 size-[28rem] -translate-x-1/2 rounded-full bg-brand-soft/70 blur-3xl"
      />
      <div className="relative mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
        <span className="grid size-16 place-items-center rounded-2xl border border-primary/10 bg-white text-primary shadow-sm">
          <HeartPulse size={28} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-0.025em] text-primary sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
          That page or job may have moved, been filled, or never existed. Let's get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/jobs"
            className={`inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark ${FOCUS}`}
          >
            See open roles <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link
            to="/"
            className={`inline-flex items-center gap-2 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
          >
            <Home size={15} aria-hidden="true" /> Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
