import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DEPARTMENTS, JOBS, SHIFTS, getJob } from '../data/jobs'
import { saveApplication } from '../lib/applications'

const STEPS = ['Role', 'About you', 'Experience', 'Review']
const EMPTY = {
  roleId: '', altRoleId: '', shiftPref: '', startDate: '',
  firstName: '', lastName: '', email: '', phone: '', city: '',
  years: '', license: '', education: '', cvName: '', coverLetter: '', consent: false,
}

export default function Apply() {
  const { id } = useParams()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ ...EMPTY, roleId: getJob(id) ? id : '' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'file' ? (e.target.files[0]?.name ?? '') : e.target.value
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const validate = (s) => {
    const e = {}
    if (s === 0 && !form.roleId) e.roleId = 'Please choose the role you are applying for.'
    if (s === 1) {
      if (!form.firstName.trim()) e.firstName = 'Required'
      if (!form.lastName.trim()) e.lastName = 'Required'
      if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address'
      if (form.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a valid phone number'
    }
    if (s === 2) {
      if (form.years === '') e.years = 'Required'
      if (!form.cvName) e.cvName = 'Please attach your CV / résumé'
    }
    if (s === 3 && !form.consent) e.consent = 'Please confirm to submit'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => validate(step) && setStep(step + 1)
  const submit = (e) => {
    e.preventDefault()
    if (!validate(3)) return
    setDone(saveApplication(form))
  }

  const role = getJob(form.roleId)

  if (done) {
    return (
      <section className="section">
        <div className="container narrow">
          <div className="card success">
            <div className="success-icon">✓</div>
            <h1>Application received!</h1>
            <p className="lead">Thank you, {done.firstName}. We've received your application for <strong>{role?.title}</strong>.</p>
            <p className="muted">Reference: <code>{done.id.slice(0, 8).toUpperCase()}</code> · A recruiter will contact you at {done.email} within 5 working days.</p>
            <div className="row center">
              <Link to="/jobs" className="btn btn-primary">Browse more roles</Link>
              <Link to="/" className="btn btn-ghost">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const Field = ({ k, label, children }) => (
    <label className={errors[k] ? 'has-error' : ''}>{label}{children}{errors[k] && <span className="error">{errors[k]}</span>}</label>
  )

  return (
    <>
      <section className="page-head">
        <div className="container narrow">
          <span className="eyebrow">Apply online</span>
          <h1>{role ? `Apply: ${role.title}` : 'Start your application'}</h1>
          <p className="lead">Takes about 3 minutes. Fields marked * are required.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container narrow">
          <ol className="stepper">
            {STEPS.map((s, i) => <li key={s} className={i === step ? 'active' : i < step ? 'done' : ''}><span>{i < step ? '✓' : i + 1}</span>{s}</li>)}
          </ol>

          <form className="card form" onSubmit={submit} noValidate>
            {step === 0 && (
              <>
                <h2>Which role are you applying for?</h2>
                {Field({ k: 'roleId', label: 'Job role *', children: (
                  <select value={form.roleId} onChange={set('roleId')}>
                    <option value="">— Select a job role —</option>
                    {DEPARTMENTS.map((d) => (
                      <optgroup key={d.id} label={`${d.icon} ${d.name}`}>
                        {JOBS.filter((j) => j.department === d.id).map((j) => <option key={j.id} value={j.id}>{j.title} · {j.type}</option>)}
                      </optgroup>
                    ))}
                  </select>
                ) })}
                {role && <p className="hint">📍 {role.summary} <Link to={`/jobs/${role.id}`}>View full description</Link></p>}
                <div className="grid-2">
                  {Field({ k: 'altRoleId', label: 'Second-choice role (optional)', children: (
                    <select value={form.altRoleId} onChange={set('altRoleId')}>
                      <option value="">No second choice</option>
                      {JOBS.filter((j) => j.id !== form.roleId).map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                  ) })}
                  {Field({ k: 'shiftPref', label: 'Preferred shift', children: (
                    <select value={form.shiftPref} onChange={set('shiftPref')}>
                      <option value="">No preference</option>
                      {SHIFTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  ) })}
                </div>
                {Field({ k: 'startDate', label: 'Earliest start date', children: <input type="date" value={form.startDate} onChange={set('startDate')} /> })}
              </>
            )}

            {step === 1 && (
              <>
                <h2>Tell us about you</h2>
                <div className="grid-2">
                  {Field({ k: 'firstName', label: 'First name *', children: <input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" /> })}
                  {Field({ k: 'lastName', label: 'Last name *', children: <input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" /> })}
                  {Field({ k: 'email', label: 'Email *', children: <input type="email" value={form.email} onChange={set('email')} autoComplete="email" /> })}
                  {Field({ k: 'phone', label: 'Phone *', children: <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /> })}
                </div>
                {Field({ k: 'city', label: 'City / location', children: <input value={form.city} onChange={set('city')} autoComplete="address-level2" /> })}
              </>
            )}

            {step === 2 && (
              <>
                <h2>Your experience</h2>
                <div className="grid-2">
                  {Field({ k: 'years', label: 'Years of relevant experience *', children: (
                    <select value={form.years} onChange={set('years')}>
                      <option value="">Select…</option>
                      {['0 (new graduate)', '1–2', '3–5', '6–10', '10+'].map((y) => <option key={y}>{y}</option>)}
                    </select>
                  ) })}
                  {Field({ k: 'education', label: 'Highest qualification', children: (
                    <select value={form.education} onChange={set('education')}>
                      <option value="">Select…</option>
                      {['High school', 'Certificate / Diploma', 'Associate degree', "Bachelor's degree", "Master's degree", 'Doctorate (MD, DO, PharmD, PhD)'].map((y) => <option key={y}>{y}</option>)}
                    </select>
                  ) })}
                </div>
                {Field({ k: 'license', label: 'Professional license / registration number (if applicable)', children: <input value={form.license} onChange={set('license')} /> })}
                {Field({ k: 'cvName', label: 'CV / résumé * (PDF or Word)', children: (
                  <div className="file-drop">
                    <input type="file" accept=".pdf,.doc,.docx" onChange={set('cvName')} />
                    <span>{form.cvName ? `📎 ${form.cvName}` : 'Click to choose a file'}</span>
                  </div>
                ) })}
                {Field({ k: 'coverLetter', label: 'Why do you want to join us? (optional)', children: <textarea rows={5} value={form.coverLetter} onChange={set('coverLetter')} /> })}
              </>
            )}

            {step === 3 && (
              <>
                <h2>Review your application</h2>
                <dl className="review">
                  <dt>Role</dt><dd>{role?.title}</dd>
                  {form.altRoleId && <><dt>Second choice</dt><dd>{getJob(form.altRoleId)?.title}</dd></>}
                  <dt>Name</dt><dd>{form.firstName} {form.lastName}</dd>
                  <dt>Email</dt><dd>{form.email}</dd>
                  <dt>Phone</dt><dd>{form.phone}</dd>
                  {form.city && <><dt>Location</dt><dd>{form.city}</dd></>}
                  <dt>Experience</dt><dd>{form.years} years</dd>
                  {form.education && <><dt>Qualification</dt><dd>{form.education}</dd></>}
                  {form.shiftPref && <><dt>Shift</dt><dd>{form.shiftPref}</dd></>}
                  {form.startDate && <><dt>Start date</dt><dd>{form.startDate}</dd></>}
                  <dt>CV</dt><dd>{form.cvName}</dd>
                </dl>
                <label className={`checkbox ${errors.consent ? 'has-error' : ''}`}>
                  <input type="checkbox" checked={form.consent} onChange={set('consent')} />
                  <span>I confirm the information is accurate and agree to it being used to assess my application.</span>
                </label>
                {errors.consent && <span className="error">{errors.consent}</span>}
              </>
            )}

            <div className="form-actions">
              {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>← Back</button> : <span />}
              {step < 3
                ? <button type="button" className="btn btn-primary" onClick={next}>Continue →</button>
                : <button type="submit" className="btn btn-primary">Submit application</button>}
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
