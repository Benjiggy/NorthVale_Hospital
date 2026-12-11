import { Link } from 'react-router-dom'
import { ArrowRight, HeartPulse } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center">
        <div className="dept-icon"><HeartPulse size={25} aria-hidden="true" /></div>
        <h1>Page not found</h1>
        <p className="muted">That page or job may have moved or been filled.</p>
        <Link to="/jobs" className="btn btn-primary">See open roles <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  )
}
