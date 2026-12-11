import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Bookmark, BookmarkCheck, UsersRound } from 'lucide-react'
import { getDept, formatSalary } from '../data/jobs'
import ScrollReveal from './ScrollReveal'

const MotionLink = motion.create(Link)

const SAVED_KEY = 'hospital-saved-jobs'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-base'

function readSaved() {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    const list = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(list) ? list : [])
  } catch {
    return new Set()
  }
}

function writeSaved(set) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...set]))
  } catch {
    /* quota exceeded — best effort */
  }
}

function safeSalary(salary) {
  try {
    const s = formatSalary(salary)
    return s && s.trim() ? s : 'Salary not listed'
  } catch {
    return 'Salary not listed'
  }
}

export default function JobCard({ job }) {
  const dept = getDept(job.department) ?? { name: job.department, icon: UsersRound }
  const [saved, setSaved] = useState(() => readSaved().has(job.id))

  // Cross-tab sync: another tab toggling the same job updates this one.
  useEffect(() => {
    const onChange = (e) => {
      if (e.key === SAVED_KEY) setSaved(readSaved().has(job.id))
    }
    window.addEventListener('storage', onChange)
    return () => window.removeEventListener('storage', onChange)
  }, [job.id])

  const toggleSaved = () => {
    const set = readSaved()
    if (set.has(job.id)) set.delete(job.id)
    else set.add(job.id)
    writeSaved(set)
    setSaved(set.has(job.id))
  }

  return (
    <ScrollReveal className="h-full">
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group flex h-full flex-col rounded-2xl border border-primary/10 bg-white p-6 shadow-sm transition-[box-shadow,border-color] duration-300 hover:border-primary/20 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
            <dept.icon size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="truncate rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-dark">
            {dept.name}
          </span>
        </div>
        <motion.button
          type="button"
          className={`grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-accent hover:text-primary ${FOCUS}`}
          aria-label={`Save ${job.title}`}
          aria-pressed={saved}
          onClick={toggleSaved}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.16 }}
        >
          {saved
            ? <BookmarkCheck size={18} aria-hidden="true" />
            : <Bookmark size={18} aria-hidden="true" />}
        </motion.button>
      </div>

      <h3 className="mt-5 font-display text-xl font-semibold leading-snug tracking-tight text-primary">
        <MotionLink
          to={`/jobs/${job.id}`}
          className={`transition-colors hover:text-brand-primary ${FOCUS}`}
          whileHover={{ x: 2 }}
        >
          {job.title}
        </MotionLink>
      </h3>

      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
        {job.summary}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <span>{job.type}</span>
        <span aria-hidden="true" className="text-slate-400">•</span>
        <span>{job.shift} shift</span>
        <span aria-hidden="true" className="text-slate-400">•</span>
        <span>{job.level}</span>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-primary/10 pt-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Annual salary
          </p>
          <p className="mt-1 text-sm font-semibold tabular-nums text-primary">
            {safeSalary(job.salary)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {job.openings} opening{job.openings === 1 ? '' : 's'}
          </p>
        </div>
        <MotionLink
          to={`/apply/${job.id}`}
          className={`group/apply inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-brand-dark transition-colors hover:bg-accent ${FOCUS}`}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
        >
          Apply
          <ArrowRight
            size={15}
            className="transition-transform motion-safe:group-hover/apply:translate-x-1"
            aria-hidden="true"
          />
        </MotionLink>
      </div>
    </motion.article>
    </ScrollReveal>
  )
}