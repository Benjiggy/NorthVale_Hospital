import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Ambulance, Bone, BriefcaseMedical, Monitor, Microscope, Pill, Stethoscope, Syringe } from 'lucide-react'
import AiImage from './AiImage'

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'

const CATEGORIES = [
  'All',
  'Clinical & Nursing',
  'Allied Health',
  'Emergency & Critical Care',
  'Admin & Support',
]

const DEPARTMENT_CARDS = [
  {
    name: 'Nursing',
    slug: 'nursing',
    category: 'Clinical & Nursing',
    openings: 13,
    icon: Syringe,
    summary: 'Critical care, ICU, pediatrics, and inpatient bedside excellence.',
    tags: ['ICU', 'ER', 'Med-Surg'],
    iconClass: 'bg-[#edf6f0] text-[#3e8068]',
    badgeClass: 'border-[#dcece4] bg-[#eef6f1] text-[#397866]',
  },
  {
    name: 'Physicians & Surgeons',
    slug: 'medical',
    category: 'Clinical & Nursing',
    openings: 5,
    icon: Stethoscope,
    summary: 'Attending physicians, specialized surgeons, and residency teams.',
    tags: ['Specialist', 'Clinic', 'OR'],
    iconClass: 'bg-[#edf4f8] text-[#557d9a]',
    badgeClass: 'border-[#dce9f2] bg-[#edf5fa] text-[#557d9a]',
  },
  {
    name: 'Allied Health',
    slug: 'allied',
    category: 'Allied Health',
    openings: 6,
    icon: Bone,
    summary: 'Physical therapy, radiology, rehabilitation, and clinical support.',
    tags: ['Therapy', 'Imaging', 'Rehab'],
    iconClass: 'bg-[#f3f4ed] text-[#777c61]',
    badgeClass: 'border-[#e5e8dc] bg-[#f3f5ed] text-[#69725d]',
  },
  {
    name: 'Diagnostics & Lab',
    slug: 'diagnostics',
    category: 'Allied Health',
    openings: 7,
    icon: Microscope,
    summary: 'Pathology, laboratory sciences, imaging, and advanced testing.',
    tags: ['Lab Tech', 'Pathology', 'Research'],
    iconClass: 'bg-[#edf7f5] text-[#477e73]',
    badgeClass: 'border-[#dcebe8] bg-[#edf7f5] text-[#477e73]',
  },
  {
    name: 'Pharmacy',
    slug: 'pharmacy',
    category: 'Clinical & Nursing',
    openings: 5,
    icon: Pill,
    summary: 'Clinical pharmacology, inpatient dispensary, and patient consultation.',
    tags: ['Clinical', 'Dispensing'],
    iconClass: 'bg-[#edf4ed] text-[#557c64]',
    badgeClass: 'border-[#dde9df] bg-[#eef5ef] text-[#557c64]',
  },
  {
    name: 'Emergency Services',
    slug: 'emergency',
    category: 'Emergency & Critical Care',
    openings: 9,
    icon: Ambulance,
    summary: 'Trauma response, paramedics, and rapid acute emergency care.',
    tags: ['Trauma', 'Paramedics', 'ER'],
    iconClass: 'bg-[#fbf2e7] text-[#9a7040]',
    badgeClass: 'border-[#eee3d1] bg-[#fbf4ea] text-[#98734a]',
  },
  {
    name: 'Administration & IT',
    slug: 'admin',
    category: 'Admin & Support',
    openings: 8,
    icon: Monitor,
    summary: 'Healthcare IT, systems engineering, operations, and leadership.',
    tags: ['IT Support', 'Operations', 'HR'],
    iconClass: 'bg-[#edf2f6] text-[#627891]',
    badgeClass: 'border-[#dde6ed] bg-[#eef3f7] text-[#627891]',
  },
  {
    name: 'Support Services',
    slug: 'support',
    category: 'Admin & Support',
    openings: 11,
    icon: BriefcaseMedical,
    summary: 'Facility operations, patient care assistance, and culinary services.',
    tags: ['Facilities', 'Nutrition', 'Security'],
    iconClass: 'bg-[#edf5f2] text-[#557e73]',
    badgeClass: 'border-[#ddece7] bg-[#eef6f3] text-[#557e73]',
  },
]

export default function DepartmentDirectory({ className = '', isPage = false }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const Heading = isPage ? 'h1' : 'h2'

  const visibleDepartments =
    activeCategory === 'All'
      ? DEPARTMENT_CARDS
      : DEPARTMENT_CARDS.filter((department) => department.category === activeCategory)

  return (
    <section className={`bg-[#f8f9f7] py-14 sm:py-16 lg:py-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#dde7de] bg-[#eef4ef] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4d6d61]">
            <span className="size-1.5 rounded-full bg-[#2d9a78]" aria-hidden="true" />
            Career pathways
          </p>
          <Heading className="font-display text-3xl font-medium leading-tight tracking-[-0.02em] text-primary sm:text-4xl">
            Browse departments by specialty
          </Heading>
          <p className="mx-auto mt-4 max-w-[620px] text-sm leading-6 text-slate-600 sm:text-base">
            Find where your skills can make the greatest impact. Explore 64 active openings across our medical, clinical, and support divisions.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter departments by specialty"
          className="mx-auto mt-8 w-full max-w-[720px] overflow-x-auto rounded-full bg-[#f1f2ed] p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex min-w-max items-center justify-center gap-1">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category
              const label = category === 'All' ? 'All (64)' : category

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all sm:px-5 ${
                    isActive
                      ? 'bg-white text-primary shadow-[0_1px_4px_rgba(14,74,87,0.10)]'
                      : 'text-slate-600 hover:bg-white/60 hover:text-primary'
                  } ${FOCUS}`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleDepartments.map((department) => {
              const Icon = department.icon

              return (
                <motion.article
                  layout
                  key={department.slug}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="group flex h-full min-h-[238px] flex-col rounded-2xl border border-[#e3e7e3] bg-white p-6 shadow-[0_1px_2px_rgba(14,74,87,0.025)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#bfcfc7] hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-[10px] border border-white/80 shadow-sm">
                      <AiImage
                        asset={`dept-${department.slug}`}
                        fallbackIcon={Icon}
                        alt={`${department.name} department`}
                        badge={false}
                        className="size-11 rounded-[10px]"
                      />
                      <span
                        className="pointer-events-none absolute inset-0 grid place-items-center rounded-[10px] bg-white/55 text-primary"
                        aria-hidden="true"
                      >
                        <Icon size={18} strokeWidth={1.65} />
                      </span>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[12px] font-medium ${department.badgeClass}`}>
                      {department.openings} openings
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-[19px] font-semibold leading-tight text-primary">
                    {department.name}
                  </h2>
                  <p className="mt-2 min-h-[42px] text-[13.5px] leading-[1.55] text-slate-600">
                    {department.summary}
                  </p>

                  <div className="mt-4 min-h-[28px] rounded-md bg-[#f5f7f6] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-600">
                    {department.tags.map((tag, index) => (
                      <span key={tag}>
                        {index > 0 && <span className="mx-1.5 text-slate-400" aria-hidden="true">•</span>}
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4">
                    <Link
                      to={`/jobs?dept=${department.slug}`}
                      className={`group/link inline-flex items-center gap-2 text-[13.5px] font-semibold text-brand-dark ${FOCUS}`}
                    >
                      View {department.openings} roles
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover/link:translate-x-1"
                      >
                        →
                      </span>
                      <span className="sr-only"> in {department.name}</span>
                    </Link>
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
