import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Clock, UsersRound } from 'lucide-react'
import AiImage from '../components/AiImage'
import JobCard from '../components/JobCard'
import { BENEFITS, HOSPITAL } from '../data/hospital'
import { JOBS, getJob, getDept, formatSalary } from '../data/jobs'
import NotFound from './NotFound'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'

const EMPLOYMENT_TYPE = {
  'Full time': 'FULL_TIME',
  'Part time': 'PART_TIME',
  'Per diem': 'PER_DIEM',
  Contract: 'CONTRACTOR',
  Temporary: 'TEMPORARY',
  Internship: 'INTERN',
}

function formatPosted(iso) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const absolute = d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000)
  const relative =
    days <= 0 ? 'Today'
    : days === 1 ? 'Yesterday'
    : days < 7 ? `${days} days ago`
    : days < 30 ? `${Math.floor(days / 7)} weeks ago`
    : null
  return { absolute, relative }
}

export default function JobDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const job = getJob(id)

  useEffect(() => {
    if (!job) return
    document.title = `${job.title} — ${HOSPITAL.name} Careers`
  }, [job?.id, job?.title])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (!job) return <NotFound />

  const dept = getDept(job.department) ?? { name: job.department, icon: UsersRound }
  const related = JOBS.filter(
    (j) => j.department === job.department && j.id !== job.id,
  ).slice(0, 3)
  const posted = formatPosted(job.posted)
  const fromJobs = state?.from ?? '/jobs'
  const backLabel = state?.from ? 'Back to results' : 'All roles'

  const responsibilities = job.responsibilities ?? []
  const requirements = job.requirements ?? []

  const jobPostingLd = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title,
    description: job.summary,
    datePosted: job.posted,
    employmentType: EMPLOYMENT_TYPE[job.type] ?? 'OTHER',
    hiringOrganization: { '@type': 'Organization', name: HOSPITAL.name },
    ...(Array.isArray(job.salary) && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: {
          '@type': 'QuantitativeValue',
          minValue: job.salary[0],
          maxValue: job.salary[1],
          unitText: 'YEAR',
        },
      },
    }),
    // TODO: jobLocation is required for Google's rich result — add once the
    // hospital address is available. Field name for Google: 'jobLocation'.
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingLd) }}
      />

      <section className="relative overflow-hidden border-b border-primary/10 bg-gradient-to-b from-accent/70 via-base to-base">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-brand-primary/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8">
          <Link
            to={fromJobs}
            className={`inline-flex items-center gap-2 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-primary ${FOCUS}`}
          >
            <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
              <dept.icon size={13} aria-hidden="true" /> {dept.name}
            </span>
            {posted?.relative && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-white/60 px-3 py-1 text-xs font-medium text-slate-600">
                <Clock size={13} aria-hidden="true" /> Posted {posted.relative.toLowerCase()}
              </span>
            )}
          </div>

          <h1 className="mt-4 max-w-[22ch] text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-primary sm:text-5xl">
            {job.title}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {job.summary}
          </p>
        </div>
      </section>

      <section className="bg-base">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
            <div>
              <AiImage
                asset={`job-${job.id}`}
                alt=""
                fallbackIcon={dept.icon}
                className="aspect-[16/9] rounded-2xl"
              />

              <div className="mt-10 space-y-10">
                {responsibilities.length > 0 && (
                  <div>
                    <h2 className="font-display text-2xl font-medium tracking-tight text-primary sm:text-3xl">
                      What you'll do
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {responsibilities.map((r) => (
                        <li key={r} className="flex gap-3 text-base leading-7 text-slate-700">
                          <Check
                            size={18}
                            strokeWidth={2}
                            className="mt-1 shrink-0 text-brand-primary"
                            aria-hidden="true"
                          />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {requirements.length > 0 && (
                  <div>
                    <h2 className="font-display text-2xl font-medium tracking-tight text-primary sm:text-3xl">
                      What you'll bring
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {requirements.map((r) => (
                        <li key={r} className="flex gap-3 text-base leading-7 text-slate-700">
                          <Check
                            size={18}
                            strokeWidth={2}
                            className="mt-1 shrink-0 text-brand-primary"
                            aria-hidden="true"
                          />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h2 className="font-display text-2xl font-medium tracking-tight text-primary sm:text-3xl">
                    What we offer
                  </h2>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    {BENEFITS.slice(0, 4).map((b) => (
                      <div key={b.title} className="flex gap-4">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/10 bg-white text-primary">
                          <b.icon size={21} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-primary">{b.title}</h3>
                          <p className="mt-1 text-sm leading-6 text-slate-600">{b.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-primary/10 bg-white p-6 shadow-sm">
                <div className="font-display text-3xl font-semibold tracking-tight text-primary">
                  {formatSalary(job.salary)}
                  <span className="ml-1 text-sm font-normal text-slate-500">/ year</span>
                </div>

                <dl className="mt-6 space-y-3 border-t border-primary/10 pt-5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Job type</dt>
                    <dd className="font-medium text-primary">{job.type}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Level</dt>
                    <dd className="font-medium text-primary">{job.level}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Shift</dt>
                    <dd className="font-medium text-primary">{job.shift}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Openings</dt>
                    <dd className="font-medium text-primary">{job.openings}</dd>
                  </div>
                  {posted && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Posted</dt>
                      <dd className="font-medium text-primary" title={posted.absolute}>
                        {posted.relative ?? posted.absolute}
                      </dd>
                    </div>
                  )}
                </dl>

                <Link
                  to={`/apply/${job.id}`}
                  className={`mt-6 flex w-full items-center justify-center rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                >
                  Apply for this role
                </Link>
                <Link
                  to="/contact"
                  className={`mt-2 flex w-full items-center justify-center rounded-full border border-primary/25 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
                >
                  Ask a recruiter
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-primary/10 bg-accent py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Keep exploring
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-primary md:text-4xl">
                  More roles in {dept.name}
                </h2>
              </div>
              <Link
                to={`/jobs?dept=${job.department}`}
                className={`inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-white ${FOCUS}`}
              >
                View all <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((j) => <JobCard key={j.id} job={j} />)}
            </div>
          </div>
        </section>
      )}

      {/* Mobile sticky apply — sits above the footer. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/10 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_-12px_rgba(14,74,87,0.25)] backdrop-blur supports-[backdrop-filter:blur(0px)]:bg-white/85 lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-primary">{job.title}</div>
            <div className="text-xs text-slate-500">{formatSalary(job.salary)} / year</div>
          </div>
          <Link
            to={`/apply/${job.id}`}
            className={`inline-flex shrink-0 items-center rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white ${FOCUS}`}
          >
            Apply
          </Link>
        </div>
      </div>
      <div className="h-24 lg:hidden" aria-hidden="true" />
    </>
  )
}