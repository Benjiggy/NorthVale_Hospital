import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center">
        <div className="dept-icon">🩹</div>
        <h1>Page not found</h1>
        <p className="muted">That page or job may have moved or been filled.</p>
        <Link to="/jobs" className="btn btn-primary">See open roles</Link>
      </div>
    </section>
  )
}
