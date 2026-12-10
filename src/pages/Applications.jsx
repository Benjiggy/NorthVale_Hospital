import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { JOBS, getJob } from '../data/jobs'
import { getApplications, updateApplication, deleteApplication } from '../lib/applications'

const STATUSES = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']

export default function Applications() {
  const [apps, setApps] = useState(getApplications)
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')

  const shown = useMemo(() => apps.filter((a) =>
    (!role || a.roleId === role) && (!status || a.status === status) &&
    (!q || `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(q.toLowerCase()))), [apps, role, status, q])

  const counts = STATUSES.map((s) => [s, apps.filter((a) => a.status === s).length])

  const exportCsv = () => {
    const cols = ['submittedAt', 'status', 'role', 'firstName', 'lastName', 'email', 'phone', 'city', 'years', 'education', 'license', 'shiftPref', 'startDate', 'cvName']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = shown.map((a) => cols.map((c) => esc(c === 'role' ? getJob(a.roleId)?.title : a[c])).join(','))
    const blob = new Blob([[cols.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'applications.csv' })
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Recruiter dashboard</span>
          <h1>Applications</h1>
          <p className="lead">Review candidates and move them through the hiring pipeline.</p>
          <p className="small muted">Demo mode: applications are stored in this browser. Connect a backend in <code>src/lib/applications.js</code> for production.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <div className="pipeline">
            {counts.map(([s, n]) => (
              <button key={s} className={`card pipe ${status === s ? 'on' : ''}`} onClick={() => setStatus(status === s ? '' : s)}>
                <strong>{n}</strong><span>{s}</span>
              </button>
            ))}
          </div>
          <div className="toolbar">
            <input placeholder="Search candidates…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">All roles</option>
              {JOBS.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={!shown.length}>⬇ Export CSV</button>
          </div>
          {apps.length === 0 ? (
            <div className="card empty">
              <h3>No applications yet</h3>
              <p className="muted">Submit a test application to see how candidates appear here.</p>
              <Link to="/apply" className="btn btn-primary">Open the application form</Link>
            </div>
          ) : (
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Candidate</th><th>Role</th><th>Experience</th><th>Submitted</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {shown.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.firstName} {a.lastName}</strong><div className="small muted">{a.email} · {a.phone}</div></td>
                      <td>{getJob(a.roleId)?.title ?? '—'}{a.altRoleId && <div className="small muted">2nd: {getJob(a.altRoleId)?.title}</div>}</td>
                      <td>{a.years}<div className="small muted">📎 {a.cvName}</div></td>
                      <td className="small">{new Date(a.submittedAt).toLocaleDateString()}</td>
                      <td>
                        <select className={`status s-${a.status.toLowerCase()}`} value={a.status} onChange={(e) => setApps(updateApplication(a.id, { status: e.target.value }))}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td><button className="icon-btn" title="Delete" onClick={() => confirm('Delete this application?') && setApps(deleteApplication(a.id))}>🗑</button></td>
                    </tr>
                  ))}
                  {!shown.length && <tr><td colSpan={6} className="muted center">No applications match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
