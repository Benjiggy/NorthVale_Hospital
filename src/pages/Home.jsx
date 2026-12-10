import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import AiImage from '../components/AiImage'
import JobCard from '../components/JobCard'
import { HOSPITAL, BENEFITS, TESTIMONIALS } from '../data/hospital'
import { DEPARTMENTS, JOBS } from '../data/jobs'

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')
  const featured = JOBS.filter((j) => j.featured)
  const totalOpenings = JOBS.reduce((n, j) => n + j.openings, 0)

  const search = (e) => {
    e.preventDefault()
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (dept) p.set('dept', dept)
    navigate(`/jobs?${p}`)
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">We're hiring · {totalOpenings} open positions</span>
            <h1>Build a career that <span className="accent">changes lives</span>.</h1>
            <p className="lead">Join {HOSPITAL.name} — nurses, doctors, therapists, technologists and support teams working together to deliver outstanding care.</p>
            <form className="search-bar" onSubmit={search}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Job title or keyword, e.g. nurse" aria-label="Keyword" />
              <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department">
                <option value="">All departments</option>
                {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <button className="btn btn-primary">Search jobs</button>
            </form>
            <div className="hero-links">
              <Link to="/apply">Apply in 3 minutes →</Link>
              <Link to="/departments">Explore departments →</Link>
            </div>
          </div>
          <div className="hero-visual">
            <AiImage asset="hero" alt="Our hospital team" />
            <div className="float-card">
              <strong>🏆 Top Employer 2026</strong>
              <span className="small muted">Regional healthcare workplace awards</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container stats-grid">
          {HOSPITAL.stats.map((s) => (
            <div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">Find your team</span><h2>Browse by department</h2></div>
            <Link to="/departments" className="btn btn-ghost">All departments</Link>
          </div>
          <div className="dept-grid">
            {DEPARTMENTS.map((d) => {
              const count = JOBS.filter((j) => j.department === d.id).length
              return (
                <Link to={`/jobs?dept=${d.id}`} key={d.id} className="card dept-tile">
                  <span className="dept-icon">{d.icon}</span>
                  <h3>{d.name}</h3>
                  <p className="small muted">{count} role{count !== 1 ? 's' : ''} open</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">Featured</span><h2>Roles we're urgently hiring</h2></div>
            <Link to="/jobs" className="btn btn-ghost">View all {JOBS.length} roles</Link>
          </div>
          <div className="job-grid">
            {featured.map((j) => <JobCard key={j.id} job={j} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <AiImage asset="mentor" alt="Mentoring at our hospital" />
          <div>
            <span className="eyebrow">Why join us</span>
            <h2>We look after the people who look after patients</h2>
            <div className="benefit-grid">
              {BENEFITS.map((b) => (
                <div key={b.title} className="benefit">
                  <span className="benefit-icon">{b.icon}</span>
                  <div><h4>{b.title}</h4><p className="small muted">{b.text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head center"><div><span className="eyebrow">Our people</span><h2>Hear it from the team</h2></div></div>
          <div className="testimonial-grid">
            {TESTIMONIALS.map((t, i) => (
              <figure key={t.name} className="card testimonial">
                <AiImage asset={`avatar-${i}`} className="avatar" badge={false} fallbackIcon="🙂" alt={t.name} />
                <blockquote>“{t.quote}”</blockquote>
                <figcaption><strong>{t.name}</strong><span className="small muted">{t.role} · {t.years} years</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta">
            <div>
              <h2>Ready to make a difference?</h2>
              <p>Applications take about 3 minutes. Our recruiters reply within 5 working days.</p>
            </div>
            <div className="cta-actions">
              <Link to="/apply" className="btn btn-light">Start your application</Link>
              <Link to="/contact" className="btn btn-outline-light">Talk to a recruiter</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
