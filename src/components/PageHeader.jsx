import ScrollReveal from './ScrollReveal'

/**
 * Shared page header used by every inner page. Keeping the eyebrow, title,
 * description and spacing in one place is what makes the pages feel like a
 * single, coherent site rather than a collection of screens.
 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
  narrow = false,
  className = '',
}) {
  return (
    <section
      className={`relative overflow-hidden border-b border-primary/10 bg-gradient-to-b from-accent/70 via-base to-base ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-brand-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-16 size-56 rounded-full bg-brand-soft/60 blur-3xl"
      />

      <ScrollReveal
        className={`relative mx-auto ${
          narrow ? 'max-w-3xl' : 'max-w-7xl'
        } px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8`}
      >
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-dark">
            <span className="size-1.5 rounded-full bg-brand-primary" aria-hidden="true" />
            {eyebrow}
          </p>
        )}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-medium leading-[1.08] tracking-[-0.025em] text-primary sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>

        {children}
      </ScrollReveal>
    </section>
  )
}
