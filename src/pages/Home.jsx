import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { ArrowRight, BedDouble, Clock, Quote, Star, Stethoscope, ThumbsUp, UserRound, UsersRound } from 'lucide-react'
import { motion } from 'framer-motion'
import AiImage from '../components/AiImage'
import JobCard from '../components/JobCard'
import ScrollReveal from '../components/ScrollReveal'
import { HOSPITAL, BENEFITS, TESTIMONIALS } from '../data/hospital'
import { DEPARTMENTS, JOBS } from '../data/jobs'

const STAT_ICONS = [UsersRound, Stethoscope, BedDouble, ThumbsUp]
const MotionLink = motion.create(Link)
const MotionButton = motion.button

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'
const FOCUS_DARK = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary'

const POPULAR_SEARCHES = [
  { label: 'Registered Nurse', filters: { q: 'Registered Nurse' } },
  { label: 'Pharmacy', filters: { dept: 'pharmacy' } },
  { label: 'Per diem', filters: { type: 'Per diem' } },
]

function Eyebrow({ children, className = '' }) {
  return (
    <p
      className={`mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-dark ${className}`}
    >
      <span className="size-1.5 rounded-full bg-brand-primary" aria-hidden="true" />
      {children}
    </p>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')

  const { totalOpenings, openingsByDept, featured } = useMemo(() => {
    const counts = {}
    let total = 0
    for (const job of JOBS) {
      total += job.openings
      counts[job.department] = (counts[job.department] || 0) + job.openings
    }

    const featuredJobs = JOBS.filter((j) => j.featured)
    const fallbackJobs = JOBS.filter((j) => !j.featured)
    const combined = [...featuredJobs, ...fallbackJobs].slice(0, 2)

    return { totalOpenings: total, openingsByDept: counts, featured: combined }
  }, [])

  const search = (e) => {
    e.preventDefault()
    const p = new URLSearchParams()
    if (q.trim()) p.set('q', q.trim())
    if (dept) p.set('dept', dept)
    const qs = p.toString()
    navigate(qs ? `/jobs?${qs}` : '/jobs')
  }

  const quickSearch = (filters) => navigate(`/jobs?${new URLSearchParams(filters)}`)

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-base">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 size-[32rem] rounded-full bg-brand-soft/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-0 size-80 rounded-full bg-accent/80 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
          <ScrollReveal>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-dark shadow-sm backdrop-blur">
              <span className="size-1.5 rounded-full bg-brand-primary" aria-hidden="true" />
              {totalOpenings} open {totalOpenings === 1 ? 'position' : 'positions'} across {DEPARTMENTS.length} departments
            </p>

            <h1 className="text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-primary sm:text-5xl lg:text-6xl">
              Care for your community. <span className="italic text-brand-primary">Grow your career.</span>
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Find meaningful work at {HOSPITAL.name}. Join a team that brings skill, compassion, and reliable care to our community every day.
            </p>

            {/* Primary Search Action */}
            <form
              role="search"
              aria-label="Search open jobs"
              className="mt-8 flex flex-col gap-2 rounded-2xl border border-primary/10 bg-white p-2.5 shadow-md transition focus-within:border-brand-primary/30 focus-within:ring-2 focus-within:ring-brand-primary/20 sm:flex-row sm:items-center"
              onSubmit={search}
            >
              <input
                type="search"
                className="min-w-0 flex-1 rounded-xl border-0 bg-transparent px-3 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title or keyword"
                aria-label="Job title or keyword"
              />
              <select
                className="w-full rounded-xl border-0 border-t border-primary/10 bg-transparent px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-0 sm:w-auto sm:min-w-44 sm:border-l sm:border-t-0"
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                aria-label="Department"
              >
                <option value="">All departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <MotionButton
                type="submit"
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark ${FOCUS}`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                Search jobs <ArrowRight size={16} aria-hidden="true" />
              </MotionButton>
            </form>

            {/* Quick Filters & Secondary Navigation */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label="Popular searches" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
                <span className="mr-1 font-medium text-slate-600" aria-hidden="true">Popular:</span>
                {POPULAR_SEARCHES.map(({ label, filters }) => (
                  <MotionButton
                    key={label}
                    type="button"
                    onClick={() => quickSearch(filters)}
                    className={`rounded-full border border-primary/10 bg-white/80 px-3 py-1.5 transition-colors hover:border-primary/25 hover:text-primary ${FOCUS}`}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    {label}
                  </MotionButton>
                ))}
              </div>

              <div className="flex items-center gap-4 text-sm font-medium">
                <Link to="/jobs" className={`inline-flex items-center gap-1 py-1 text-primary transition-colors hover:text-brand-primary ${FOCUS}`}>
                  All roles <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link to="/departments" className={`inline-flex items-center gap-1 py-1 text-slate-600 transition-colors hover:text-primary ${FOCUS}`}>
                  Teams <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="relative" delay={0.12}>
            <div
              aria-hidden="true"
              className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-brand-soft via-white to-accent opacity-80 blur-2xl"
            />
            <AiImage
              asset="hero"
              alt="Our hospital team collaborating in a bright clinical hallway"
              badge={false}
              priority
              className="aspect-[4/3] rounded-3xl shadow-xl"
            />
            <div className="absolute -bottom-5 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-xl border border-primary/10 bg-white p-4 shadow-xl sm:-left-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-primary">
                <Clock size={20} aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-sm font-bold text-primary">48h average response</strong>
                <small className="text-xs text-slate-500">3-minute apply · No cover letter</small>
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Stats Bar */}
      <section aria-label="Hospital highlights" className="border-y border-primary/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-7 px-4 py-8 sm:px-6 md:grid-cols-4 md:gap-6 lg:px-8">
          {HOSPITAL.stats.map((s, i) => {
            const Icon = STAT_ICONS[i] ?? ThumbsUp
            return (
              <ScrollReveal key={s.label} className="flex items-center gap-3" delay={i * 0.05} distance={10}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-brand-dark">
                  <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="flex flex-col">
                  <strong className="text-xl font-bold tabular-nums tracking-tight text-primary sm:text-2xl">{s.value}</strong>
                  <small className="text-xs text-slate-500 sm:text-sm">{s.label}</small>
                </span>
              </ScrollReveal>
            )
          })}
        </div>
      </section>

      {/* Departments */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>Find your team</Eyebrow>
              <h2 className="text-3xl font-medium tracking-tight text-primary md:text-4xl">Browse by department</h2>
            </div>
            <Link
              to="/departments"
              className={`inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent ${FOCUS}`}
            >
              All departments <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((d, i) => {
              const count = openingsByDept[d.id] ?? 0
              const countLabel = count === 1 ? '1 opening' : `${count} openings`
              return (
                <ScrollReveal key={d.id} className="h-full" delay={Math.min(i * 0.04, 0.24)}>
                <MotionLink
                  to={`/jobs?dept=${d.id}`}
                  className={`group relative flex min-h-48 h-full flex-col rounded-2xl border border-primary/10 bg-white p-5 transition-[box-shadow,border-color] hover:border-primary/25 hover:shadow-md ${FOCUS}`}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <span
                    className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      count > 0 ? 'bg-accent text-primary' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {countLabel}
                  </span>
                  <span className="mb-6 grid size-11 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <d.icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="mb-1 pr-2 text-base font-semibold text-primary">{d.name}</h3>
                  <p className="mt-auto text-sm text-slate-500">
                    Explore open roles{' '}
                    <ArrowRight
                      className="ml-1 inline-block transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
                      size={14}
                      aria-hidden="true"
                    />
                  </p>
                </MotionLink>
                </ScrollReveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="bg-base py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>Featured</Eyebrow>
              <h2 className="text-3xl font-medium tracking-tight text-primary md:text-4xl">Featured opportunities</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-slate-600">
              Join a team where your work makes a difference in the lives of patients and families.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
            <MotionLink
              to="/jobs"
              className={`group flex min-h-72 flex-col justify-between rounded-2xl bg-primary p-6 text-white transition-[background-color,box-shadow] hover:bg-brand-dark hover:shadow-lg sm:p-7 ${FOCUS_DARK}`}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/65">Your next step</p>
                <h3 className="mt-4 max-w-[15ch] text-3xl font-medium leading-tight tracking-tight text-white">
                  Find the role that fits you.
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/75">
                  Explore {DEPARTMENTS.length} departments and {totalOpenings} open positions across {HOSPITAL.name}.
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">
                View all open roles{' '}
                <ArrowRight
                  className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
                  size={17}
                  aria-hidden="true"
                />
              </span>
            </MotionLink>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-accent/70 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="lg:sticky lg:top-24">
            <AiImage asset="mentor" alt="Senior clinician mentoring a colleague at our hospital" className="aspect-[4/3] rounded-2xl shadow-md" />
          </div>
          <div className="py-1 lg:py-5">
            <Eyebrow>Why join us</Eyebrow>
            <h2 className="max-w-[18ch] text-3xl font-medium leading-tight tracking-tight text-primary md:text-4xl">
              We look after the people who look after patients.
            </h2>
            <div className="mt-8 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {BENEFITS.map((b, i) => (
                <ScrollReveal key={b.title} className="flex gap-4" delay={Math.min(i * 0.04, 0.2)} distance={10}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/10 bg-white text-primary">
                    <b.icon size={21} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mb-1 text-sm font-semibold text-primary">{b.title}</h3>
                    <p className="text-sm leading-6 text-slate-600">{b.text}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-center text-center sm:mb-10">
            <Eyebrow className="justify-center">Our people</Eyebrow>
            <h2 className="text-3xl font-medium tracking-tight text-primary md:text-4xl">Hear it from the team</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => {
              const rating = typeof t.rating === 'number' ? t.rating : 5
              return (
                <ScrollReveal key={t.name} className="h-full" delay={i * 0.06}>
                <motion.figure
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white p-6 shadow-sm sm:p-7"
                >
                  <Quote className="absolute right-5 top-5 text-primary opacity-10" size={48} strokeWidth={1.5} aria-hidden="true" />
                  <div className="mb-4 flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }, (_, star) => (
                      <Star key={star} size={14} strokeWidth={1.5} fill={star < rating ? 'currentColor' : 'none'} aria-hidden="true" />
                    ))}
                    <span className="sr-only">{rating} out of 5</span>
                  </div>
                  <blockquote className="relative flex-1 font-display text-xl leading-8 text-primary">“{t.quote}”</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-primary/10 pt-4">
                    <AiImage asset={`avatar-${i}`} className="size-12 shrink-0 rounded-full" badge={false} fallbackIcon={UserRound} alt={t.name} />
                    <span>
                      <strong className="block text-sm font-semibold text-primary">{t.name}</strong>
                      <span className="mt-1 block text-xs text-slate-500">
                        {t.role} <span aria-hidden="true">·</span> {t.years} {t.years === 1 ? 'year' : 'years'}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
                </ScrollReveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-primary">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-brand-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-white/5 blur-3xl"
        />
        <ScrollReveal className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Take the next step</p>
          <h2 className="mx-auto max-w-[16ch] text-4xl font-medium leading-tight tracking-tight text-white sm:text-5xl">
            Ready to make a difference?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/75">
            Applications take about 3 minutes. Average response time is 48 hours, and no cover letter is required.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <MotionLink
              to="/apply"
              className={`inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS_DARK}`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Start your application <ArrowRight size={16} aria-hidden="true" />
            </MotionLink>
            <MotionLink
              to="/contact"
              className={`inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 ${FOCUS_DARK}`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Talk to a recruiter
            </MotionLink>
          </div>
          </ScrollReveal>
      </section>
    </>
  )
}
