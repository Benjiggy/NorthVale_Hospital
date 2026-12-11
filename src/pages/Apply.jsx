import { cloneElement, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Briefcase, Check, FileText, X } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { DEPARTMENTS, JOBS, SHIFTS, getJob } from '../data/jobs'
import { saveApplication } from '../lib/applications'

const STEPS = ['Role', 'About you', 'Experience', 'Review']
const EMPTY = {
  roleId: '', altRoleId: '', shiftPref: '', startDate: '',
  firstName: '', lastName: '', email: '', phone: '', city: '',
  years: '', license: '', education: '', cvName: '', coverLetter: '', consent: false,
}

const INPUT =
  'w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20'
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'

function FormField({ id, label, required, error, children }) {
  const input = cloneElement(children, {
    id,
    name: children.props.name ?? id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    'aria-required': required ? true : undefined,
  })
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-primary">
        {label}
        {required && <span className="ml-0.5 text-brand-primary" aria-hidden="true">*</span>}
      </label>
      {input}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

// Date-only "YYYY-MM-DD" must be parsed as a local date — `new Date("YYYY-MM-DD")`
// is UTC midnight and shows the previous day in negative-UTC timezones.
function formatDate(iso) {
  if (!iso) return ''
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso)
  const d = new Date(dateOnly ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function experienceLabel(years) {
  if (!years) return ''
  if (years === '0 (new graduate)') return 'New graduate'
  return `${years} years`
}

export default function Apply() {
  const { id } = useParams()
  const storageKey = `apply:${id ?? 'general'}`

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(() => {
    try {
      const saved = sessionStorage.getItem(storageKey)
      if (saved) return { ...EMPTY, ...JSON.parse(saved) }
    } catch { /* ignore */ }
    return { ...EMPTY, roleId: getJob(id) ? id : '' }
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [done, setDone] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const stepHeadingRef = useRef(null)
  const successHeadingRef = useRef(null)
  const fileInputRef = useRef(null)
  const prevStep = useRef(step)

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(form)) } catch { /* ignore */ }
  }, [form, storageKey])

  useEffect(() => {
    if (prevStep.current !== step) {
      stepHeadingRef.current?.focus()
      prevStep.current = step
    }
  }, [step])

  useEffect(() => {
    if (done) {
      window.scrollTo(0, 0)
      successHeadingRef.current?.focus()
    }
  }, [done])

  const set = (k) => (e) => {
    const target = e.target
    const v =
      target.type === 'checkbox' ? target.checked :
      target.type === 'file'    ? (target.files?.[0]?.name ?? '') :
                                  target.value
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const clearFile = () => {
    setForm((f) => ({ ...f, cvName: '' }))
    if (fileInputRef.current) fileInputRef.current.value = ''
    setErrors((er) => ({ ...er, cvName: undefined }))
  }

  const validateStep = (s) => {
    const e = {}
    if (s === 0 && !form.roleId) e.roleId = 'Please choose the role you are applying for.'
    if (s === 1) {
      if (!form.firstName.trim()) e.firstName = 'First name is required'
      if (!form.lastName.trim()) e.lastName = 'Last name is required'
      if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address'
      if ((form.phone ?? '').replace(/\D/g, '').length < 7) e.phone = 'Enter a valid phone number'
    }
    if (s === 2) {
      if (form.years === '') e.years = 'Please select your experience level'
      if (!form.cvName) e.cvName = 'Please attach your CV / résumé'
    }
    if (s === 3 && !form.consent) e.consent = 'Please confirm to submit'
    return e
  }

  const goNext = () => {
    const e = validateStep(step)
    setErrors(e)
    if (Object.keys(e).length === 0) setStep(step + 1)
  }

  // Async by contract: `saveApplication` may be sync or return a Promise.
  const submit = async () => {
    for (let s = 0; s <= 3; s++) {
      const errs = validateStep(s)
      if (Object.keys(errs).length > 0) {
        setErrors(errs)
        setStep(s)
        return
      }
    }
    setErrors({})
    setSubmitError(null)
    setSubmitting(true)
    try {
      const result = await Promise.resolve(saveApplication(form))
      try { sessionStorage.removeItem(storageKey) } catch { /* ignore */ }
      setDone(result)
    } catch {
      setSubmitError(
        'Something went wrong while submitting. Please try again — if it keeps failing, email careers@northvalegeneral.org.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (step === 3) submit()
    else goNext()
  }

  const role = getJob(form.roleId)

  if (done) {
    const reference = done.id ? String(done.id).slice(0, 8).toUpperCase() : null
    const firstName = done.firstName ?? form.firstName
    const email = done.email ?? form.email
    return (
      <section className="bg-base py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-brand-primary/10 text-brand-primary">
            <Check size={30} strokeWidth={2.4} aria-hidden="true" />
          </div>
          <h1
            ref={successHeadingRef}
            tabIndex={-1}
            className="mt-6 font-display text-3xl font-medium tracking-tight text-primary focus:outline-none sm:text-4xl"
          >
            Application received
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Thank you{firstName ? `, ${firstName}` : ''}. We've received your application for{' '}
            <strong className="text-primary">{role?.title ?? 'the selected role'}</strong>.
          </p>
          <div className="mt-8 rounded-2xl border border-primary/10 bg-white p-5 text-left shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">What happens next</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              A recruiter will review your application and contact you
              {email ? <> at <strong className="text-primary">{email}</strong></> : null} within 48 hours.
              {reference && (
                <> Your reference is{' '}
                  <code className="rounded bg-base px-1.5 py-0.5 text-xs font-semibold">{reference}</code>.
                </>
              )}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/jobs"
              className={`inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
            >
              Browse more roles <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className={`inline-flex items-center gap-2 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
            >
              Back to home
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <PageHeader
        narrow
        eyebrow="Apply online"
        title={role ? `Apply: ${role.title}` : 'Start your application'}
        description={
          <>
            Takes about 3 minutes. Fields marked <span className="font-semibold text-brand-dark">*</span> are required.
          </>
        }
      />

      <section className="bg-base">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <ol className="mb-6 grid grid-cols-4 gap-2 sm:gap-3" aria-label="Progress">
            {STEPS.map((s, i) => {
              const state = i === step ? 'active' : i < step ? 'done' : 'upcoming'
              return (
                <li
                  key={s}
                  aria-current={i === step ? 'step' : undefined}
                  className="flex flex-col gap-2"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${
                        state === 'done'
                          ? 'bg-brand-primary text-white'
                          : state === 'active'
                          ? 'bg-primary text-white'
                          : 'border border-primary/20 bg-white text-slate-500'
                      }`}
                      aria-hidden="true"
                    >
                      {state === 'done' ? <Check size={13} strokeWidth={2.5} /> : i + 1}
                    </span>
                    <span className={`hidden text-sm sm:inline ${state === 'active' ? 'font-semibold text-primary' : 'text-slate-500'}`}>
                      {s}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1 rounded-full transition-colors ${i <= step ? 'bg-brand-primary' : 'bg-primary/10'}`}
                  />
                </li>
              )
            })}
          </ol>

          <form
            className="rounded-2xl border border-primary/10 bg-white p-6 shadow-sm sm:p-8"
            onSubmit={handleFormSubmit}
            noValidate
          >
            {step === 0 && (
              <>
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-medium tracking-tight text-primary focus:outline-none">
                  Which role are you applying for?
                  <span className="sr-only"> (step 1 of 4)</span>
                </h2>
                <div className="mt-5 space-y-4">
                  <FormField id="roleId" label="Job role" required error={errors.roleId}>
                    <select value={form.roleId} onChange={set('roleId')} className={INPUT}>
                      <option value="">— Select a job role —</option>
                      {DEPARTMENTS.map((d) => (
                        <optgroup key={d.id} label={d.name}>
                          {JOBS.filter((j) => j.department === d.id).map((j) => (
                            <option key={j.id} value={j.id}>{j.title} · {j.type}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </FormField>

                  {role && (
                    <div className="rounded-xl bg-accent p-4">
                      <p className="flex gap-2 text-sm leading-6 text-slate-600">
                        <Briefcase size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                        <span>{role.summary}</span>
                      </p>
                      <Link
                        to={`/jobs/${role.id}`}
                        className={`mt-1 inline-flex items-center gap-1 py-1 text-sm font-semibold text-primary hover:underline ${FOCUS}`}
                      >
                        View full description <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField id="altRoleId" label="Second-choice role (optional)">
                      <select value={form.altRoleId} onChange={set('altRoleId')} className={INPUT}>
                        <option value="">No second choice</option>
                        {JOBS.filter((j) => j.id !== form.roleId).map((j) => (
                          <option key={j.id} value={j.id}>{j.title}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField id="shiftPref" label="Preferred shift">
                      <select value={form.shiftPref} onChange={set('shiftPref')} className={INPUT}>
                        <option value="">No preference</option>
                        {SHIFTS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </FormField>
                  </div>

                  <FormField id="startDate" label="Earliest start date">
                    <input type="date" value={form.startDate} onChange={set('startDate')} className={INPUT} />
                  </FormField>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-medium tracking-tight text-primary focus:outline-none">
                  Tell us about you
                  <span className="sr-only"> (step 2 of 4)</span>
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField id="firstName" label="First name" required error={errors.firstName}>
                    <input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" className={INPUT} />
                  </FormField>
                  <FormField id="lastName" label="Last name" required error={errors.lastName}>
                    <input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" className={INPUT} />
                  </FormField>
                  <FormField id="email" label="Email" required error={errors.email}>
                    <input type="email" value={form.email} onChange={set('email')} autoComplete="email" className={INPUT} />
                  </FormField>
                  <FormField id="phone" label="Phone" required error={errors.phone}>
                    <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" className={INPUT} />
                  </FormField>
                </div>
                <div className="mt-4">
                  <FormField id="city" label="City / location">
                    <input value={form.city} onChange={set('city')} autoComplete="address-level2" className={INPUT} />
                  </FormField>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-medium tracking-tight text-primary focus:outline-none">
                  Your experience
                  <span className="sr-only"> (step 3 of 4)</span>
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField id="years" label="Years of relevant experience" required error={errors.years}>
                    <select value={form.years} onChange={set('years')} className={INPUT}>
                      <option value="">Select…</option>
                      {['0 (new graduate)', '1–2', '3–5', '6–10', '10+'].map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </FormField>
                  <FormField id="education" label="Highest qualification">
                    <select value={form.education} onChange={set('education')} className={INPUT}>
                      <option value="">Select…</option>
                      {['High school', 'Certificate / Diploma', 'Associate degree', "Bachelor's degree", "Master's degree", 'Doctorate (MD, DO, PharmD, PhD)'].map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </FormField>
                </div>
                <div className="mt-4">
                  <FormField id="license" label="Professional license / registration number (if applicable)">
                    <input value={form.license} onChange={set('license')} className={INPUT} />
                  </FormField>
                </div>
                <div className="mt-4">
                  {/* Input is the direct child so FormField's cloneElement lands on the real control. */}
                  <FormField id="cvName" label="CV / résumé (PDF or Word)" required error={errors.cvName}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={set('cvName')}
                      className={`${INPUT} file:mr-3 file:rounded-full file:border-0 file:bg-brand-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-dark`}
                    />
                  </FormField>
                  {form.cvName && (
                    <p className="mt-2 inline-flex items-center gap-2 text-xs text-slate-500">
                      <FileText size={13} aria-hidden="true" />
                      <span className="truncate">{form.cvName}</span>
                      <button
                        type="button"
                        onClick={clearFile}
                        aria-label="Remove attached file"
                        className={`grid size-6 shrink-0 place-items-center rounded-full border border-primary/15 text-slate-500 hover:border-primary/30 hover:text-primary ${FOCUS}`}
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    </p>
                  )}
                </div>
                <div className="mt-4">
                  <FormField id="coverLetter" label="Why do you want to join us? (optional)">
                    <textarea rows={5} value={form.coverLetter} onChange={set('coverLetter')} className={INPUT} />
                  </FormField>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-medium tracking-tight text-primary focus:outline-none">
                  Review your application
                  <span className="sr-only"> (step 4 of 4)</span>
                </h2>
                <dl className="mt-5 divide-y divide-primary/10 rounded-xl border border-primary/10 bg-base text-sm">
                  {[
                    { label: 'Role', value: role?.title },
                    { label: 'Second choice', value: form.altRoleId ? getJob(form.altRoleId)?.title : '' },
                    { label: 'Name', value: `${form.firstName} ${form.lastName}`.trim() },
                    { label: 'Email', value: form.email },
                    { label: 'Phone', value: form.phone },
                    { label: 'Location', value: form.city },
                    { label: 'Experience', value: experienceLabel(form.years) },
                    { label: 'Qualification', value: form.education },
                    { label: 'Shift', value: form.shiftPref },
                    { label: 'Start date', value: form.startDate ? formatDate(form.startDate) : '' },
                    { label: 'CV', value: form.cvName },
                  ]
                    .filter((row) => row.value)
                    .map((row) => (
                      <div key={row.label} className="flex justify-between gap-4 px-4 py-3">
                        <dt className="shrink-0 text-slate-500">{row.label}</dt>
                        <dd className="min-w-0 break-words text-right font-medium text-primary">{row.value}</dd>
                      </div>
                    ))}
                </dl>
                <div className="mt-5">
                  <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={set('consent')}
                      aria-required="true"
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      className="mt-1 size-4 shrink-0 rounded border-primary/30 text-brand-primary focus:ring-brand-primary"
                    />
                    <span>I confirm the information is accurate and agree to it being used to assess my application.</span>
                  </label>
                  {errors.consent && (
                    <p id="consent-error" role="alert" className="mt-2 text-sm text-red-600">{errors.consent}</p>
                  )}
                </div>
                {submitError && (
                  <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {submitError}
                  </p>
                )}
              </>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-primary/10 pt-5">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => { setStep(step - 1); setSubmitError(null) }}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
                >
                  <ArrowLeft size={15} aria-hidden="true" /> Back
                </button>
              ) : <span />}
              {step < 3 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className={`inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                >
                  Continue <ArrowRight size={15} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
                >
                  {submitting ? 'Submitting…' : 'Submit application'}
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  )
}