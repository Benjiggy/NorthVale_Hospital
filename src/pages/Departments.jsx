import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AiImage from '../components/AiImage'
import { DEPARTMENTS, JOBS } from '../data/jobs'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'
const MAX_ROLES = 4

export default function Departments() {
  const totalOpenings = JOBS.reduce((n, j) => n + j.openings, 0)

  return (
    <>
      <section className="border-b border-primary/10 bg-base">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Our teams</p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.025em] text-primary sm:text-5xl">
            Departments
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {DEPARTMENTS.length} teams, {totalOpenings} open position{totalOpenings === 1 ? '' : 's'}.
            Every department plays a part in patient care — find the team where you'll thrive.
          </p>
        </div>
      </section>

      <section className="bg-base">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {DEPARTMENTS.length === 0 ? (
            <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center">
              <h2 className="font-display text-xl font-semibold text-primary">No departments listed</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                We're setting up this page.{' '}
                <Link
                  to="/jobs"
                  className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}
                >
                  Browse open roles
                </Link>{' '}
                in the meantime.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {DEPARTMENTS.map((d) => {
                const roles = JOBS.filter((j) => j.department === d.id)
                const openings = roles.reduce((n, j) => n + j.openings, 0)
                const visible = roles.slice(0, MAX_ROLES)
                const overflow = roles.length - visible.length
                const headingId = `dept-${d.id}-name`

                return (
                  <article
                    key={d.id}
                    aria-labelledby={headingId}
                    className="flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white"
                  >
                    <AiImage
                      asset={`dept-${d.id}`}
                      fallbackIcon={d.icon}
                      alt=""
                      className="aspect-[16/9] w-full"
                    />

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                          <d.icon size={20} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <div>
                          <h2 id={headingId} className="font-display text-xl font-semibold tracking-tight text-primary">
                            {d.name}
                          </h2>
                          <p className="text-xs text-slate-500">
                            {openings} open position{openings === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-600">{d.desc}</p>

                      {visible.length > 0 && (
                        <ul className="mt-4 divide-y divide-primary/10 rounded-xl border border-primary/10">
                          {visible.map((r) => (
                            <li key={r.id}>
                              <Link
                                to={`/jobs/${r.id}`}
                                className={`flex items-center justify-between gap-3 px-3 py-2.5 text-sm text-primary transition-colors hover:bg-accent ${FOCUS}`}
                              >
                                <span className="truncate font-medium">{r.title}</span>
                                <span className="shrink-0 text-xs text-slate-500">{r.type}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}

                      {overflow > 0 && (
                        <p className="mt-2 text-xs text-slate-500">
                          + {overflow} more role{overflow === 1 ? '' : 's'}
                        </p>
                      )}

                      <div className="mt-auto pt-5">
                        {roles.length > 0 ? (
                          <Link
                            to={`/jobs?dept=${d.id}`}
                            className={`inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                          >
                            View all roles
                            <ArrowRight size={15} aria-hidden="true" />
                            <span className="sr-only"> in {d.name}</span>
                          </Link>
                        ) : (
                          <p className="text-sm leading-6 text-slate-500">
                            No open roles right now.{' '}
                            <Link
                              to="/contact"
                              className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}
                            >
                              Contact the team
                            </Link>
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}