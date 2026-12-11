import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText, Trash2 } from 'lucide-react'
import { JOBS, getJob } from '../data/jobs'
import { getApplications, updateApplication, deleteApplication } from '../lib/applications'

const STATUSES = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']

const STATUS_TONE = {
  New:       'bg-sky-50 text-sky-800 border-sky-200',
  Screening: 'bg-violet-50 text-violet-800 border-violet-200',
  Interview: 'bg-amber-50 text-amber-800 border-amber-200',
  Offer:     'bg-emerald-50 text-emerald-800 border-emerald-200',
  Hired:     'bg-green-100 text-green-900 border-green-300',
  Rejected:  'bg-slate-100 text-slate-700 border-slate-200',
}

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'
const INPUT =
  'rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20'

// CSV injection: Excel/Sheets treat cells starting with = + - @ (or tab/CR) as
// formulas. A malicious candidate could submit =HYPERLINK("…") as their first
// name. Prefix such cells with a single quote to defuse.
const csvCell = (v) => {
  const s = String(v ?? '')
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

function formatWhen(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const dayStart = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((dayStart(new Date()) - dayStart(d)) / 86_400_000)
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  if (days === 0) return `Today · ${time}`
  if (days === 1) return `Yesterday · ${time}`
  if (days > 1 && days < 7) return `${days} days ago`
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Applications() {
  const [apps, setApps] = useState(() => {
    try { return getApplications() ?? [] } catch { return [] }
  })
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')

  // Refresh when the tab becomes visible — the dashboard may be open while the
  // user submits an application in another tab.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        try { setApps(getApplications() ?? []) } catch { /* ignore */ }
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const shown = useMemo(() => {
    const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return apps
      .filter((a) => {
        if (role && a.roleId !== role) return false
        if (status && a.status !== status) return false
        if (tokens.length === 0) return true
        const hay = `${a.firstName} ${a.lastName} ${a.email} ${a.phone ?? ''} ${getJob(a.roleId)?.title ?? ''}`.toLowerCase()
        return tokens.every((t) => hay.includes(t))
      })
      .sort((a, b) => String(b.submittedAt ?? '').localeCompare(String(a.submittedAt ?? '')))
  }, [apps, role, status, q])

  const counts = useMemo(() => {
    const m = Object.fromEntries(STATUSES.map((s) => [s, 0]))
    for (const a of apps) if (m[a.status] !== undefined) m[a.status]++
    return m
  }, [apps])

  const setAppStatus = (id, value) => {
    // Preserves the original contract: updateApplication returns the new list.
    setApps(updateApplication(id, { status: value, updatedAt: new Date().toISOString() }))
  }

  const deleteApp = (a) => {
    if (!window.confirm(`Delete the application from ${a.firstName} ${a.lastName}? This cannot be undone.`)) return
    setApps(deleteApplication(a.id))
  }

  const exportCsv = () => {
    const cols = [
      ['id', (a) => a.id],
      ['submittedAt', (a) => a.submittedAt],
      ['status', (a) => a.status],
      ['role', (a) => getJob(a.roleId)?.title ?? ''],
      ['altRole', (a) => (a.altRoleId ? getJob(a.altRoleId)?.title ?? '' : '')],
      ['firstName', (a) => a.firstName],
      ['lastName', (a) => a.lastName],
      ['email', (a) => a.email],
      ['phone', (a) => a.phone],
      ['city', (a) => a.city],
      ['years', (a) => a.years],
      ['education', (a) => a.education],
      ['license', (a) => a.license],
      ['shiftPref', (a) => a.shiftPref],
      ['startDate', (a) => a.startDate],
      ['cvName', (a) => a.cvName],
      ['coverLetter', (a) => a.coverLetter],
    ]
    const header = cols.map(([k]) => csvCell(k)).join(',')
    const rows = shown.map((a) => cols.map(([, get]) => csvCell(get(a))).join(','))
    // UTF-8 BOM (Excel mangles accents without it) + CRLF (Excel's expectation).
    const csv = '\ufeff' + [header, ...rows].join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`
    // Firefox requires the anchor to be in the document for click() to navigate.
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const total = apps.length
  const shownCount = shown.length
  const filterActive = Boolean(role || status || q.trim())
  const clearFilters = () => { setQ(''); setRole(''); setStatus('') }

  return (
    <>
      <section className="border-b border-primary/10 bg-base">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Recruiter dashboard</p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.025em] text-primary sm:text-5xl">Applications</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Review candidates and move them through the hiring pipeline.
          </p>
          <p className="mt-4 max-w-2xl rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
            <strong className="font-semibold">Demo mode.</strong> Applications live in this browser only.
            This dashboard shows real candidate data if anyone submits a real application — put it behind
            authentication before deploying.
          </p>
        </div>
      </section>

      <section className="bg-base">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <p className="sr-only" role="status">
            {shownCount} of {total} applications shown
            {status ? `, filtered to ${status}` : ''}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={status === ''}
              onClick={() => setStatus('')}
              className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                status === ''
                  ? 'border-primary bg-primary text-white'
                  : 'border-primary/15 bg-white text-primary hover:border-primary/30 hover:bg-accent'
              } ${FOCUS}`}
            >
              <strong className="block text-lg font-semibold tabular-nums">{total}</strong>
              <span className={`text-xs ${status === '' ? 'text-white/80' : 'text-slate-500'}`}>All</span>
            </button>
            {STATUSES.map((s) => {
              const on = status === s
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setStatus(on ? '' : s)}
                  className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                    on
                      ? 'border-primary bg-primary text-white'
                      : 'border-primary/15 bg-white text-primary hover:border-primary/30 hover:bg-accent'
                  } ${FOCUS}`}
                >
                  <strong className="block text-lg font-semibold tabular-nums">{counts[s]}</strong>
                  <span className={`text-xs ${on ? 'text-white/80' : 'text-slate-500'}`}>{s}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <label className="min-w-[220px] flex-1">
              <span className="sr-only">Search candidates</span>
              <input
                type="search"
                placeholder="Search name, email, phone or role…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className={`${INPUT} w-full`}
              />
            </label>
            <label>
              <span className="sr-only">Filter by role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)} className={INPUT}>
                <option value="">All roles</option>
                {JOBS.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
            </label>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!shownCount}
              className={`inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
            >
              <Download size={15} aria-hidden="true" /> Export CSV ({shownCount})
            </button>
            {filterActive && (
              <button
                type="button"
                onClick={clearFilters}
                className={`text-sm font-semibold text-brand-primary underline underline-offset-2 hover:text-brand-dark ${FOCUS}`}
              >
                Clear filters
              </button>
            )}
          </div>

          {total === 0 ? (
            <div className="mt-6 rounded-2xl border border-primary/10 bg-white p-8 text-center">
              <h2 className="font-display text-xl font-semibold text-primary">No applications yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Submit a test application to see how candidates appear here.
              </p>
              <Link
                to="/apply"
                className={`mt-5 inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
              >
                Open the application form
              </Link>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-primary/10 bg-white">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <caption className="sr-only">Applications</caption>
                <thead>
                  <tr className="border-b border-primary/10 bg-base text-left text-xs uppercase tracking-wider text-slate-500">
                    <th scope="col" className="px-4 py-3 font-semibold">Candidate</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Role</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Experience</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Submitted</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/10">
                  {shown.map((a) => (
                    <tr key={a.id} className="hover:bg-base/60">
                      <td className="px-4 py-3 align-top">
                        <strong className="font-semibold text-primary">{a.firstName} {a.lastName}</strong>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {a.email}{a.phone ? <> · {a.phone}</> : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top text-slate-700">
                        {getJob(a.roleId)?.title ?? '—'}
                        {a.altRoleId && (
                          <div className="mt-0.5 text-xs text-slate-500">
                            2nd choice: {getJob(a.altRoleId)?.title ?? '—'}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top text-slate-700">
                        {a.years ? `${a.years} years` : '—'}
                        {a.cvName && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                            <FileText size={13} className="shrink-0" aria-hidden="true" />
                            <span className="truncate" title={a.cvName}>{a.cvName}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-slate-600" title={a.submittedAt ?? ''}>
                        {formatWhen(a.submittedAt)}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <select
                          value={a.status}
                          onChange={(e) => setAppStatus(a.id, e.target.value)}
                          aria-label={`Status for ${a.firstName} ${a.lastName}`}
                          className={`rounded-lg border px-2 py-1 text-xs font-medium ${STATUS_TONE[a.status] ?? 'border-primary/15 bg-white text-slate-700'} ${FOCUS}`}
                        >
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 align-top text-right">
                        <button
                          type="button"
                          onClick={() => deleteApp(a)}
                          aria-label={`Delete application from ${a.firstName} ${a.lastName}`}
                          className={`grid size-8 place-items-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600 ${FOCUS}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {shownCount === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                        No applications match these filters.{' '}
                        <button
                          type="button"
                          onClick={clearFilters}
                          className={`font-semibold text-brand-primary underline underline-offset-2 hover:text-brand-dark ${FOCUS}`}
                        >
                          Clear filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}