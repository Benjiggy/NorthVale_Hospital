import { Link } from 'react-router-dom'
import AiImage from '../components/AiImage'
import { DEPARTMENTS, JOBS } from '../data/jobs'

export default function Departments() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Our teams</span>
          <h1>Departments</h1>
          <p className="lead">Every department plays a part in patient care. Find the team where you'll thrive.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container dept-list">
          {DEPARTMENTS.map((d, i) => {
            const roles = JOBS.filter((j) => j.department === d.id)
            return (
              <article key={d.id} className={`card dept-row ${i % 2 ? 'reverse' : ''}`}>
                <AiImage asset={`dept-${d.id}`} fallbackIcon={d.icon} alt={d.name} />
                <div className="dept-row-body">
                  <span className="dept-icon">{d.icon}</span>
                  <h2>{d.name}</h2>
                  <p className="muted">{d.desc}</p>
                  <ul className="role-links">
                    {roles.map((r) => <li key={r.id}><Link to={`/jobs/${r.id}`}>{r.title}</Link><span className="tag">{r.type}</span></li>)}
                  </ul>
                  <Link to={`/jobs?dept=${d.id}`} className="btn btn-primary btn-sm">See {roles.length} open role{roles.length !== 1 ? 's' : ''}</Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}
