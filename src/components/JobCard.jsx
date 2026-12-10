import { Link } from 'react-router-dom'
import AiImage from './AiImage'
import { getDept, formatSalary } from '../data/jobs'

export default function JobCard({ job }) {
  const dept = getDept(job.department)
  return (
    <article className="card job-card">
      <Link to={`/jobs/${job.id}`} className="job-card-img">
        <AiImage asset={`job-${job.id}`} fallbackIcon={dept.icon} alt={job.title} />
      </Link>
      <div className="job-card-body">
        <span className="chip">{dept.icon} {dept.name}</span>
        <h3><Link to={`/jobs/${job.id}`}>{job.title}</Link></h3>
        <p className="muted">{job.summary}</p>
        <div className="tags">
          <span className="tag">{job.type}</span>
          <span className="tag">{job.level}</span>
          <span className="tag">{job.shift} shift</span>
        </div>
        <div className="job-card-foot">
          <strong>{formatSalary(job.salary)}</strong>
          <span className="small muted">{job.openings} opening{job.openings > 1 ? 's' : ''}</span>
        </div>
      </div>
    </article>
  )
}
