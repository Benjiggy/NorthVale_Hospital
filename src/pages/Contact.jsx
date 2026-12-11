import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock3, Mail, MapPin, Phone } from 'lucide-react'
import AiImage from '../components/AiImage'
import { HOSPITAL } from '../data/hospital'

const TOPICS = [
  'A specific job role',
  'Graduate & residency programs',
  'Internships & volunteering',
  'Visa sponsorship',
  'Something else',
]

const EMPTY = { name: '', email: '', topic: TOPICS[0], message: '' }
const MESSAGES_KEY = 'hospital-contact-messages'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'
const INPUT =
  'w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20'

// Demo-mode persistence. Replace with `await fetch('/api/contact', ...)` and the
// stored flag becomes irrelevant — the API is the source of truth.
function saveMessage(form) {
  const entry = {
    id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    ...form,
    submittedAt: new Date().toISOString(),
  }
  try {
    const raw = localStorage.getItem(MESSAGES_KEY)
    const list = raw ? JSON.parse(raw) : []
    localStorage.setItem(MESSAGES_KEY, JSON.stringify([entry, ...list].slice(0, 50)))
    return { ...entry, stored: true }
  } catch {
    return { ...entry, stored: false }
  }
}

function FieldError({ id, message }) {
  if (!message) return null
  return <p id={id} role="alert" className="mt-1 text-sm text-red-600">{message}</p>
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'success'
  const [result, setResult] = useState(null)
  const successHeadingRef = useRef(null)
  const firstFieldRef = useRef(null)

  useEffect(() => {
    if (status === 'success') {
      window.scrollTo({ top: 0 })
      successHeadingRef.current?.focus()
    }
  }, [status])

  const set = (k) => (e) => {
    const v = e.target.value
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const validate = () => {
    const err = {}
    if (!form.name.trim()) err.name = 'Please tell us your name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Enter a valid email address'
    if (form.message.trim().length < 10) err.message = 'A sentence or two helps us route your question'
    return err
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const err = validate()
    setErrors(err)
    if (Object.keys(err).length > 0) {
      document.getElementById(Object.keys(err)[0])?.focus()
      return
    }
    const saved = saveMessage(form)
    setResult(saved)
    setStatus('success')
  }

  const reset = () => {
    setForm(EMPTY)
    setErrors({})
    setResult(null)
    setStatus('idle')
    requestAnimationFrame(() => firstFieldRef.current?.focus())
  }

  const emailHref = HOSPITAL.email ? `mailto:${HOSPITAL.email}` : undefined
  const phoneHref = HOSPITAL.phone
    ? `tel:${String(HOSPITAL.phone).replace(/[^+\d]/g, '')}`
    : undefined

  return (
    <>
      <section className="border-b border-primary/10 bg-base">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Get in touch</p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.025em] text-primary sm:text-5xl">
            Talk to our recruitment team
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Questions about a role, visas, or what it's like to work here? We're happy to help.
          </p>
        </div>
      </section>

      <section className="bg-base">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
            <div>
              {status === 'success' ? (
                <div className="rounded-2xl border border-primary/10 bg-white p-6 sm:p-8">
                  <div className="grid size-14 place-items-center rounded-full bg-brand-primary/10 text-brand-primary">
                    <Check size={26} strokeWidth={2.4} aria-hidden="true" />
                  </div>
                  <h2
                    ref={successHeadingRef}
                    tabIndex={-1}
                    className="mt-5 font-display text-2xl font-medium tracking-tight text-primary focus:outline-none sm:text-3xl"
                  >
                    {result?.stored === false ? 'Message not saved' : 'Message received'}
                  </h2>
                  {result?.stored === false ? (
                    <p role="alert" className="mt-3 text-base leading-7 text-slate-600">
                      We couldn't store your message in this browser. Please email us directly at{' '}
                      {emailHref ? (
                        <a href={emailHref} className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}>
                          {HOSPITAL.email}
                        </a>
                      ) : 'our team'}{' '}
                      so your question reaches us.
                    </p>
                  ) : (
                    <p className="mt-3 text-base leading-7 text-slate-600">
                      Thanks{result?.name ? `, ${result.name.trim().split(/\s+/)[0]}` : ''}.
                      A recruiter typically replies within 48 hours
                      {result?.email ? <> to <strong className="text-primary">{result.email}</strong></> : null}.
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={reset}
                      className={`inline-flex items-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent ${FOCUS}`}
                    >
                      Send another message
                    </button>
                    <Link
                      to="/jobs"
                      className={`inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                    >
                      Browse open roles
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  noValidate
                  className="rounded-2xl border border-primary/10 bg-white p-6 sm:p-8"
                >
                  <h2 className="font-display text-2xl font-medium tracking-tight text-primary sm:text-3xl">
                    Send us a message
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    All fields are required.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-sm font-medium text-primary">Name</span>
                      <input
                        ref={firstFieldRef}
                        id="name"
                        name="name"
                        value={form.name}
                        onChange={set('name')}
                        required
                        autoComplete="name"
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={errors.name ? 'name-error' : undefined}
                        className={`${INPUT} mt-1.5`}
                      />
                      <FieldError id="name-error" message={errors.name} />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-primary">Email</span>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={set('email')}
                        required
                        autoComplete="email"
                        aria-invalid={errors.email ? true : undefined}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        className={`${INPUT} mt-1.5`}
                      />
                      <FieldError id="email-error" message={errors.email} />
                    </label>
                  </div>

                  <label className="mt-4 block">
                    <span className="text-sm font-medium text-primary">Topic</span>
                    <select
                      id="topic"
                      name="topic"
                      value={form.topic}
                      onChange={set('topic')}
                      className={`${INPUT} mt-1.5`}
                    >
                      {TOPICS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </label>

                  <label className="mt-4 block">
                    <span className="text-sm font-medium text-primary">Message</span>
                    <textarea
                      id="message"
                      name="message"
                      rows={6}
                      value={form.message}
                      onChange={set('message')}
                      required
                      aria-invalid={errors.message ? true : undefined}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                      className={`${INPUT} mt-1.5`}
                    />
                    <FieldError id="message-error" message={errors.message} />
                  </label>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark ${FOCUS}`}
                    >
                      Send message
                    </button>
                    <p className="text-xs text-slate-500">
                      Or email us at{' '}
                      {emailHref ? (
                        <a
                          href={emailHref}
                          className={`font-semibold text-primary underline underline-offset-2 hover:text-brand-primary ${FOCUS}`}
                        >
                          {HOSPITAL.email}
                        </a>
                      ) : '—'}
                    </p>
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Demo mode — your message is stored in this browser only.
                    Connect a backend to enable real delivery.
                  </p>
                </form>
              )}
            </div>

            <aside className="space-y-4">
              <AiImage asset="contact" alt="" className="aspect-[4/3] w-full rounded-2xl" />
              <div className="rounded-2xl border border-primary/10 bg-white p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Contact details
                </h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {HOSPITAL.address && (
                    <li className="flex gap-3">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                      <address className="not-italic leading-6 text-slate-600">{HOSPITAL.address}</address>
                    </li>
                  )}
                  {HOSPITAL.phone && (
                    <li className="flex gap-3">
                      <Phone size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                      <a
                        href={phoneHref}
                        className={`leading-6 text-slate-700 hover:text-primary hover:underline ${FOCUS}`}
                      >
                        {HOSPITAL.phone}
                      </a>
                    </li>
                  )}
                  {HOSPITAL.email && (
                    <li className="flex gap-3">
                      <Mail size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                      <a
                        href={emailHref}
                        className={`break-all leading-6 text-slate-700 hover:text-primary hover:underline ${FOCUS}`}
                      >
                        {HOSPITAL.email}
                      </a>
                    </li>
                  )}
                  <li className="flex gap-3">
                    <Clock3 size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="leading-6 text-slate-600">
                      Mon–Fri, 8:00–18:00
                      <span className="block text-xs text-slate-500">Local time</span>
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}