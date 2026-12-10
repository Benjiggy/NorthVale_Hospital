import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { HOSPITAL } from '../data/hospital'

const LINKS = [
  ['/', 'Home'],
  ['/jobs', 'Open Roles'],
  ['/departments', 'Departments'],
  ['/ai-studio', 'AI Image Studio'],
  ['/applications', 'Recruiter Dashboard'],
  ['/contact', 'Contact'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-mark">✚</span>
          <span><strong>{HOSPITAL.short}</strong> Careers</span>
        </Link>
        <button className="menu-btn" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={`nav ${open ? 'open' : ''}`}>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <Link to="/apply" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Apply now</Link>
        </nav>
      </div>
    </header>
  )
}
