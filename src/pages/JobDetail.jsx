import { Link, useParams } from 'react-router-dom'
import AiImage from '../components/AiImage'
import JobCard from '../components/JobCard'
import { BENEFITS } from '../data/hospital'
import { JOBS, getJob, getDept, formatSalary } from '../data/jobs'
import NotFound from './NotFound'

export default function JobDetail() {
  const { id } = useParams()
  const job = getJob(id)
  if (!job) return <NotFound />
  const dept = getDept(job.department)
  const related = JOBS.filter((j) => j.department === job.department && j.id !== job.id).slice(0, 3)
  const posted = new Date(job.posted).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <section className="page-head">
        <div className="container">
          <Link to="/jobs" className="back">← All roles</Link>
          <span className="chip">{dept.icon} {dept.name}</span>
          <h1>{job.title}</h1>
          <p className="lead">{job.summary}</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container detail-layout">
          <div>
            <AiImage asset={`job-${job.id}`} alt={job.title} fallbackIcon={dept.icon} className="rounded" />
            <div className="prose">
              <h2>What you'll do</h2>
              <ul className="check">{job.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
              <h2>What you'll bring</h2>
              <ul className="check">{job.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
              <h2>What we offer</h2>
              <div className="benefit-grid">
                {BENEFITS.slice(0, 4).map((b) => (
                  <div key={b.title} className="benefit"><span className="benefit-icon">{b.icon}</span><div><h4>{b.title}</h4><p className="small muted">{b.text}</p></div></div>
                ))}
              </div>
            </div>
          </div>
          <aside className="card sticky summary">
            <div className="summary-salary">{formatSalary(job.salary)}<span className="small muted"> / year</span></div>
            <dl>
              <dt>Job type</dt><dd>{job.type}</dd>
              <dt>Level</dt><dd>{job.level}</dd>
              <dt>Shift</dt><dd>{job.shift}</dd>
              <dt>Openings</dt><dd>{job.openings}</dd>
              <dt>Posted</dt><dd>{posted}</dd>
            </dl>
            <Link to={`/apply/${job.id}`} className="btn btn-primary btn-block">Apply for this role</Link>
            <Link to="/contact" className="btn btn-ghost btn-block">Ask a recruiter</Link>
          </aside>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section alt">
          <div className="container">
            <h2>More roles in {dept.name}</h2>
            <div className="job-grid">{related.map((j) => <JobCard key={j.id} job={j} />)}</div>
          </div>
        </section>
      )}
    </>
  )
}
