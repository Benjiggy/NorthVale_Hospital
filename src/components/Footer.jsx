import { Link } from 'react-router-dom'
import { HOSPITAL } from '../data/hospital'
import { DEPARTMENTS } from '../data/jobs'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo"><span className="logo-mark">✚</span><span><strong>{HOSPITAL.short}</strong> Careers</span></div>
          <p className="muted">{HOSPITAL.tagline} Serving our community since {HOSPITAL.founded}.</p>
          <p className="small muted">{HOSPITAL.name} is an equal opportunity employer. We welcome applicants of every background.</p>
        </div>
        <div>
          <h4>Departments</h4>
          {DEPARTMENTS.slice(0, 6).map((d) => <Link key={d.id} to={`/jobs?dept=${d.id}`}>{d.name}</Link>)}
        </div>
        <div>
          <h4>Candidates</h4>
          <Link to="/jobs">Search jobs</Link>
          <Link to="/apply">Apply online</Link>
          <Link to="/departments">Explore departments</Link>
          <Link to="/contact">Talk to a recruiter</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>{HOSPITAL.address}</p>
          <p>{HOSPITAL.phone}</p>
          <p>{HOSPITAL.email}</p>
        </div>
      </div>
      <div className="container footer-bottom small muted">
        © {new Date().getFullYear()} {HOSPITAL.name}. Images on this site are AI generated.
      </div>
    </footer>
  )
}
