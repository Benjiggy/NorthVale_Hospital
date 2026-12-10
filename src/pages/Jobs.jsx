import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import JobCard from '../components/JobCard'
import { DEPARTMENTS, JOBS, JOB_TYPES, LEVELS, SHIFTS } from '../data/jobs'

const SORTS = { newest: 'Newest first', salary: 'Highest salary', openings: 'Most openings' }

export default function Jobs() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const dept = params.get('dept') ?? ''
  const type = params.get('type') ?? ''
  const level = params.get('level') ?? ''
  const shift = params.get('shift') ?? ''
  const sort = params.get('sort') ?? 'newest'

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = JOBS.filter((j) =>
      (!term || `${j.title} ${j.summary} ${j.requirements.join(' ')}`.toLowerCase().includes(term)) &&
      (!dept || j.department === dept) && (!type || j.type === type) &&
      (!level || j.level === level) && (!shift || j.shift === shift))
    const sorters = {
      newest: (a, b) => b.posted.localeCompare(a.posted),
      salary: (a, b) => b.salary[1] - a.salary[1],
      openings: (a, b) => b.openings - a.openings,
    }
    return [...list].sort(sorters[sort] ?? sorters.newest)
  }, [q, dept, type, level, shift, sort])

  const filtersOn = q || dept || type || level || shift

  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Careers</span>
          <h1>Open roles</h1>
          <p className="lead">{JOBS.length} job roles across {DEPARTMENTS.length} departments. Filter to find yours.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container jobs-layout">
          <aside className="card filters">
            <label>Keyword
              <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="e.g. ICU, pharmacist" />
            </label>
            <label>Department
              <select value={dept} onChange={(e) => set('dept', e.target.value)}>
                <option value="">All departments</option>
                {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
            <label>Job type
              <select value={type} onChange={(e) => set('type', e.target.value)}>
                <option value="">Any type</option>
                {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label>Experience level
              <select value={level} onChange={(e) => set('level', e.target.value)}>
                <option value="">Any level</option>
                {LEVELS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label>Shift
              <select value={shift} onChange={(e) => set('shift', e.target.value)}>
                <option value="">Any shift</option>
                {SHIFTS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            {filtersOn && <button className="btn btn-ghost btn-sm" onClick={() => setParams({})}>Clear filters</button>}
          </aside>
          <div>
            <div className="results-bar">
              <span><strong>{results.length}</strong> role{results.length !== 1 ? 's' : ''} found</span>
              <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {results.length ? (
              <div className="job-grid two">{results.map((j) => <JobCard key={j.id} job={j} />)}</div>
            ) : (
              <div className="card empty">
                <h3>No roles match those filters</h3>
                <p className="muted">Try removing a filter — or send us a general application and we'll keep you in mind.</p>
                <button className="btn btn-primary" onClick={() => setParams({})}>Show all roles</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
