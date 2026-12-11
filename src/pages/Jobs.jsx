import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import JobCard from '../components/JobCard'
import PageHeader from '../components/PageHeader'
import { DEPARTMENTS, JOBS, JOB_TYPES, LEVELS, SHIFTS } from '../data/jobs'

const SORTS = { newest: 'Newest first', salary: 'Highest salary', openings: 'Most openings' }
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'
const FIELD = { dept: 'department', type: 'type', level: 'level', shift: 'shift' }

const deptName = (id) => DEPARTMENTS.find((d) => d.id === id)?.name ?? id
const maxSalary = (j) => (Array.isArray(j.salary) ? (j.salary[1] ?? 0) : 0)

const jobMatchesTerm = (job, term) => {
  const tokens = term.toLowerCase().split(/\s+/).filter(Boolean)
  const haystack = `${job.title} ${job.summary} ${job.requirements.join(' ')} ${deptName(job.department)}`.toLowerCase()
  return tokens.every((t) => haystack.includes(t))
}

const jobMatchesFilters = (job, f, skipKey = null) => {
  if (skipKey !== 'q' && f.q && !jobMatchesTerm(job, f.q)) return false
  if (skipKey !== 'dept' && f.dept && job.department !== f.dept) return false
  if (skipKey !== 'type' && f.type && job.type !== f.type) return false
  if (skipKey !== 'level' && f.level && job.level !== f.level) return false
  if (skipKey !== 'shift' && f.shift && job.shift !== f.shift) return false
  return true
}

// How many jobs would match if this option were selected, holding other filters fixed.
const facetCount = (key, value, f) =>
  JOBS.filter((j) => jobMatchesFilters(j, f, key) && j[FIELD[key]] === value).length

export default function Jobs() {
  const [params, setParams] = useSearchParams()

  // Read + validate all filter values from the URL.
  const filters = {
    q: params.get('q') ?? '',
    dept: DEPARTMENTS.some((d) => d.id === params.get('dept')) ? params.get('dept') : '',
    type: JOB_TYPES.includes(params.get('type')) ? params.get('type') : '',
    level: LEVELS.includes(params.get('level')) ? params.get('level') : '',
    shift: SHIFTS.includes(params.get('shift')) ? params.get('shift') : '',
  }
  const sortKey = SORTS[params.get('sort')] ? params.get('sort') : 'newest'
  const { q, dept, type, level, shift } = filters

  // ---- Keyword input: local state, debounced to URL ----
  const [qInput, setQInput] = useState(q)
  useEffect(() => { setQInput(q) }, [q])
  useEffect(() => {
    if (qInput.trim() === q) return
    const t = setTimeout(() => {
      const next = new URLSearchParams(params)
      const v = qInput.trim()
      if (v) next.set('q', v)
      else next.delete('q')
      setParams(next, { replace: true })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput, q, params])

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const removeFilter = (key) => {
    if (key === 'q') {
      setQInput('')
      const next = new URLSearchParams(params)
      next.delete('q')
      setParams(next)
      return
    }
    setFilter(key, '')
  }

  const clearAll = () => {
    setQInput('')
    setParams({}, { replace: true })
  }

  // ---- Results ----
  const results = useMemo(() => {
    const list = JOBS.filter((j) => jobMatchesFilters(j, filters))
    const sorters = {
      newest: (a, b) => (b.posted ?? '').localeCompare(a.posted ?? ''),
      salary: (a, b) => maxSalary(b) - maxSalary(a),
      openings: (a, b) => (b.openings ?? 0) - (a.openings ?? 0),
    }
    return [...list].sort(sorters[sortKey] ?? sorters.newest)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, dept, type, level, shift, sortKey])

  const activeFilters = [
    q && { key: 'q', label: `“${q}”` },
    dept && { key: 'dept', label: deptName(dept) },
    type && { key: 'type', label: type },
    level && { key: 'level', label: level },
    shift && { key: 'shift', label: shift },
  ].filter(Boolean)

  const [filtersOpen, setFiltersOpen] = useState(false)
  const hasJobs = JOBS.length > 0

  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Open roles"
        description={`${JOBS.length} job roles across ${DEPARTMENTS.length} departments. Filter to find yours.`}
      />

      <section className="bg-base">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">

            {/* Mobile filter toggle */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                aria-controls="filters-panel"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-accent ${FOCUS}`}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                {filtersOpen ? 'Hide filters' : 'Filters'}
                {activeFilters.length > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-white">
                    {activeFilters.length}
                  </span>
                )}
              </button>
            </div>

            {/* Filter panel */}
            <aside
              id="filters-panel"
              className={`${filtersOpen ? 'block' : 'hidden'} self-start rounded-2xl border border-primary/10 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:block`}
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-primary/10 pb-3">
                <h2 className="flex items-center gap-2 font-sans text-sm font-semibold text-primary">
                  <SlidersHorizontal size={15} aria-hidden="true" /> Filters
                </h2>
                {activeFilters.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className={`text-xs font-semibold text-brand-dark underline underline-offset-2 hover:text-primary ${FOCUS}`}
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-primary">
                  Keyword
                  <input
                    value={qInput}
                    onChange={(e) => setQInput(e.target.value)}
                    placeholder="e.g. ICU, pharmacist"
                    className={`mt-1.5 w-full rounded-lg border border-primary/15 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20`}
                  />
                </label>

                <label className="block text-sm font-medium text-primary">
                  Department
                  <select
                    value={dept}
                    onChange={(e) => setFilter('dept', e.target.value)}
                    className={`mt-1.5 w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${FOCUS}`}
                  >
                    <option value="">All departments</option>
                    {DEPARTMENTS.map((d) => {
                      const n = facetCount('dept', d.id, filters)
                      return (
                        <option key={d.id} value={d.id} disabled={n === 0 && dept !== d.id}>
                          {d.name} ({n})
                        </option>
                      )
                    })}
                  </select>
                </label>

                <label className="block text-sm font-medium text-primary">
                  Job type
                  <select
                    value={type}
                    onChange={(e) => setFilter('type', e.target.value)}
                    className={`mt-1.5 w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${FOCUS}`}
                  >
                    <option value="">Any type</option>
                    {JOB_TYPES.map((t) => {
                      const n = facetCount('type', t, filters)
                      return <option key={t} value={t} disabled={n === 0 && type !== t}>{t} ({n})</option>
                    })}
                  </select>
                </label>

                <label className="block text-sm font-medium text-primary">
                  Experience level
                  <select
                    value={level}
                    onChange={(e) => setFilter('level', e.target.value)}
                    className={`mt-1.5 w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${FOCUS}`}
                  >
                    <option value="">Any level</option>
                    {LEVELS.map((t) => {
                      const n = facetCount('level', t, filters)
                      return <option key={t} value={t} disabled={n === 0 && level !== t}>{t} ({n})</option>
                    })}
                  </select>
                </label>

                <label className="block text-sm font-medium text-primary">
                  Shift
                  <select
                    value={shift}
                    onChange={(e) => setFilter('shift', e.target.value)}
                    className={`mt-1.5 w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${FOCUS}`}
                  >
                    <option value="">Any shift</option>
                    {SHIFTS.map((t) => {
                      const n = facetCount('shift', t, filters)
                      return <option key={t} value={t} disabled={n === 0 && shift !== t}>{t} ({n})</option>
                    })}
                  </select>
                </label>

                {activeFilters.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> Clear filters
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark lg:hidden ${FOCUS}`}
                >
                  Show {results.length} {results.length === 1 ? 'role' : 'roles'}
                </button>
              </div>
            </aside>

            {/* Results column */}
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  className="text-sm text-slate-600"
                >
                  <strong className="font-semibold text-primary tabular-nums">{results.length}</strong>
                  {' '}role{results.length === 1 ? '' : 's'} found
                  {activeFilters.length > 0 && <span className="text-slate-500"> · filtered</span>}
                </p>
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="hidden sm:inline">Sort by</span>
                  <select
                    value={sortKey}
                    onChange={(e) => setFilter('sort', e.target.value)}
                    aria-label="Sort by"
                    className={`rounded-lg border border-primary/15 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 ${FOCUS}`}
                  >
                    {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
              </div>

              {activeFilters.length > 0 && (
                <div className="mb-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
                  {activeFilters.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => removeFilter(f.key)}
                      aria-label={`Remove filter: ${f.label}`}
                      className={`inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-white px-3 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/30 hover:bg-accent ${FOCUS}`}
                    >
                      {f.label}
                      <X size={12} aria-hidden="true" />
                    </button>
                  ))}
                  {activeFilters.length > 1 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className={`rounded-full px-2 py-1 text-xs font-semibold text-brand-primary underline underline-offset-2 hover:text-brand-dark ${FOCUS}`}
                    >
                      Clear all
                    </button>
                  )}
                </div>
              )}

              {!hasJobs ? (
                <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center">
                  <h2 className="font-display text-xl font-semibold text-primary">No open roles right now</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                    We aren't hiring at the moment, but we'd still like to hear from you.{' '}
                    <Link to="/apply" className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}>
                      Send a general application
                    </Link>{' '}
                    and we'll be in touch when a role opens.
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center">
                  <h2 className="font-display text-xl font-semibold text-primary">No roles match those filters</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                    Try removing a filter, or{' '}
                    <Link to="/apply" className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}>
                      send us a general application
                    </Link>{' '}
                    and we'll keep you in mind.
                  </p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className={`mt-5 inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> Show all roles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {results.map((j) => <JobCard key={j.id} job={j} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}