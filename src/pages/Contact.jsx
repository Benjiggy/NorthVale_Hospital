import { useState } from 'react'
import AiImage from '../components/AiImage'
import { HOSPITAL } from '../data/hospital'

export default function Contact() {
  const [sent, setSent] = useState(false)
  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Get in touch</span>
          <h1>Talk to our recruitment team</h1>
          <p className="lead">Questions about a role, visas, or what it's like to work here? We're happy to help.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container split top">
          <div>
            {sent ? (
              <div className="card success">
                <div className="success-icon">✓</div>
                <h2>Message sent</h2>
                <p className="muted">Thanks — a recruiter will reply within 2 working days.</p>
                <button className="btn btn-ghost" onClick={() => setSent(false)}>Send another</button>
              </div>
            ) : (
              <form className="card form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
                <div className="grid-2">
                  <label>Name<input required /></label>
                  <label>Email<input type="email" required /></label>
                </div>
                <label>Topic
                  <select><option>A specific job role</option><option>Graduate & residency programs</option><option>Internships & volunteering</option><option>Visa sponsorship</option><option>Something else</option></select>
                </label>
                <label>Message<textarea rows={6} required /></label>
                <button className="btn btn-primary">Send message</button>
              </form>
            )}
          </div>
          <div className="contact-side">
            <AiImage asset="contact" alt="Our recruitment team" className="rounded" />
            <div className="card contact-info">
              <p>📍 {HOSPITAL.address}</p>
              <p>📞 {HOSPITAL.phone}</p>
              <p>✉️ {HOSPITAL.email}</p>
              <p>🕘 Mon–Fri, 8:00–18:00</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
