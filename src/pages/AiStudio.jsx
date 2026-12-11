import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Download, Image as ImageIcon, Save, Sparkles, Trash2, X } from 'lucide-react'
import { DEPARTMENTS, JOBS, getJob } from '../data/jobs'
import { HOSPITAL } from '../data/hospital'
import { IMAGE_STYLES, POLLINATIONS_KEY, generateImage, toDataUrl } from '../lib/aiImage'

const SIZES = {
  landscape: { label: 'Landscape · job board banner', width: 1216, height: 684 },
  square:    { label: 'Square · social post',        width: 1024, height: 1024 },
  portrait:  { label: 'Portrait · story / poster',   width: 768,  height: 1152 },
}
const SCENES = [
  'at work with patients',
  'smiling team portrait',
  'walking through a bright hospital corridor',
  'during a training session',
  'celebrating with colleagues',
]
const GALLERY_KEY = 'hospital-ai-gallery'
const BATCH = POLLINATIONS_KEY ? 4 : 1
const COOLDOWN = POLLINATIONS_KEY ? 0 : 46
const MAX_ITEMS = 24

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'
const INPUT =
  'w-full rounded-lg border border-primary/15 bg-white px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20'

const randomSeed = () => Math.floor(Math.random() * 1_000_000)
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)

const uuid = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const extFrom = (blob) => {
  const sub = (blob?.type ?? '').split('/')[1]
  if (!sub) return 'bin'
  if (sub === 'jpeg') return 'jpg'
  if (sub === 'svg+xml') return 'svg'
  return sub
}

const shortAlt = (item) => {
  if (item.role && item.scene) return `AI-generated image: ${item.role}, ${item.scene}`
  if (item.role) return `AI-generated image: ${item.role}`
  return 'AI-generated image'
}

export default function AiStudio() {
  const [roleId, setRoleId] = useState(JOBS[0]?.id ?? '')
  const [scene, setScene] = useState(SCENES[0])
  const [style, setStyle] = useState('photo')
  const [size, setSize] = useState('landscape')
  const [extra, setExtra] = useState('')
  const [items, setItems] = useState([])
  const [wait, setWait] = useState(0)
  const [gallery, setGallery] = useState(() => {
    try {
      const raw = localStorage.getItem(GALLERY_KEY)
      return raw ? JSON.parse(raw) ?? [] : []
    } catch { return [] }
  })
  const [storageWarning, setStorageWarning] = useState(null)

  // Track every object URL so we can revoke on unmount / on drop.
  const liveUrls = useRef(new Set())
  const trackUrl = (url) => { if (url) liveUrls.current.add(url); return url }

  useEffect(() => {
    return () => {
      for (const url of liveUrls.current) URL.revokeObjectURL(url)
      liveUrls.current.clear()
    }
  }, [])

  // Persist gallery (best-effort with quota warning).
  useEffect(() => {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery.slice(0, 24)))
      setStorageWarning(null)
    } catch {
      setStorageWarning(
        'Gallery is full — new saves may be lost on reload. Clear some images to make room.',
      )
    }
  }, [gallery])

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => Math.max(0, w - 1)), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const role = roleId ? getJob(roleId) : null
  const prompt = role
    ? [`${role.title.replace(' — ', ' ')} ${scene}`, extra.trim()].filter(Boolean).join(', ')
    : ''
  const { width, height } = SIZES[size]
  const busy = items.some((i) => i.status === 'loading')

  // Live status for screen readers.
  const loadingCount = items.filter((i) => i.status === 'loading').length
  const readyCount = items.filter((i) => i.status === 'ready').length
  const errorCount = items.filter((i) => i.status === 'error').length
  const statusMessage =
    loadingCount > 0
      ? `Generating ${loadingCount} image${loadingCount === 1 ? '' : 's'}. ${readyCount} ready.`
      : errorCount > 0
      ? `${errorCount} image${errorCount === 1 ? '' : 's'} failed to generate.`
      : readyCount > 0
      ? `${readyCount} image${readyCount === 1 ? '' : 's'} ready.`
      : ''

  const patch = (key, p) =>
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i)))

  const dropItem = (key) => {
    setItems((list) => {
      const target = list.find((i) => i.key === key)
      if (target?.url) {
        URL.revokeObjectURL(target.url)
        liveUrls.current.delete(target.url)
      }
      return list.filter((i) => i.key !== key)
    })
  }

  const generate = () => {
    if (!role) return
    const captured = { role: role.title, scene, prompt, style, width, height }
    const batch = Array.from({ length: BATCH }, () => ({
      key: uuid(),
      ...captured,
      seed: randomSeed(),
      status: 'loading',
    }))
    setItems((list) => {
      const next = [...batch, ...list]
      if (next.length <= MAX_ITEMS) return next
      // Never drop in-flight items. Drop the oldest completed items first.
      const droppable = next
        .map((it, i) => ({ it, i }))
        .filter(({ it }) => it.status !== 'loading')
        .sort((a, b) => b.i - a.i)
        .slice(0, next.length - MAX_ITEMS)
      const dropIdx = new Set(droppable.map(({ i }) => i))
      for (const { it } of droppable) {
        if (it.url) {
          URL.revokeObjectURL(it.url)
          liveUrls.current.delete(it.url)
        }
      }
      return next.filter((_, i) => !dropIdx.has(i))
    })
    batch.forEach(async (spec) => {
      try {
        const blob = await generateImage(spec.prompt, spec)
        const url = trackUrl(URL.createObjectURL(blob))
        patch(spec.key, { status: 'ready', blob, url })
      } catch (err) {
        patch(spec.key, { status: 'error', error: err?.message ?? 'Generation failed' })
        if (err?.retryAfter) setWait(err.retryAfter + 1)
      }
    })
    setWait(COOLDOWN)
  }

  const save = async (item) => {
    if (!item.blob || gallery.some((g) => g.key === item.key)) return
    try {
      const dataUrl = await toDataUrl(item.blob)
      setGallery((g) => [
        {
          key: item.key,
          prompt: item.prompt,
          role: item.role,
          scene: item.scene,
          style: item.style,
          dataUrl,
          createdAt: Date.now(),
        },
        ...g,
      ])
      patch(item.key, { saved: true })
    } catch (err) {
      patch(item.key, { saveError: err?.message ?? 'Could not save image' })
    }
  }

  const clearGallery = () => {
    if (gallery.length === 0) return
    if (window.confirm(`Remove all ${gallery.length} saved image${gallery.length === 1 ? '' : 's'}? This cannot be undone.`)) {
      setGallery([])
    }
  }

  return (
    <>
      <section className="border-b border-primary/10 bg-base">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Recruitment resources</p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.025em] text-primary sm:text-5xl">AI Image Studio</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Generate recruitment images for any job role at {HOSPITAL.short} — for job posts, social media and posters.
          </p>
        </div>
      </section>

      <section className="bg-base">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[340px_1fr] lg:gap-10 lg:px-8 lg:py-14">
          <aside className="self-start rounded-2xl border border-primary/10 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-primary">
                Job role
                <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className={`${INPUT} mt-1.5`}>
                  {DEPARTMENTS.map((d) => (
                    <optgroup key={d.id} label={d.name}>
                      {JOBS.filter((j) => j.department === d.id).map((j) => (
                        <option key={j.id} value={j.id}>{j.title}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-primary">
                Scene
                <select value={scene} onChange={(e) => setScene(e.target.value)} className={`${INPUT} mt-1.5`}>
                  {SCENES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>

              <fieldset>
                <legend className="text-sm font-medium text-primary">Style</legend>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {Object.keys(IMAGE_STYLES).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={style === s}
                      onClick={() => setStyle(s)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                        style === s
                          ? 'bg-primary text-white'
                          : 'border border-primary/15 bg-white text-primary hover:border-primary/30 hover:bg-accent'
                      } ${FOCUS}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm font-medium text-primary">
                Format
                <select value={size} onChange={(e) => setSize(e.target.value)} className={`${INPUT} mt-1.5`}>
                  {Object.entries(SIZES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </label>

              <label className="block text-sm font-medium text-primary">
                Extra details (optional)
                <textarea
                  rows={3}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  placeholder="e.g. night shift, warm lighting, teal scrubs"
                  className={`${INPUT} mt-1.5`}
                />
              </label>

              <div className="rounded-xl border border-primary/10 bg-base p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Prompt preview</p>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">{prompt || '—'}</p>
              </div>

              <button
                type="button"
                onClick={generate}
                disabled={busy || wait > 0 || !role}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
              >
                {busy ? 'Generating…' : wait > 0 ? `Next image in ${wait}s` : (
                  <>
                    <Sparkles size={16} aria-hidden="true" />
                    Generate {BATCH > 1 ? `${BATCH} images` : 'image'}
                  </>
                )}
              </button>

              <p className="text-xs leading-5 text-slate-500">
                {POLLINATIONS_KEY
                  ? 'Unlimited generation is enabled with your API key.'
                  : 'Free mode: 1 image every 45 seconds. Add VITE_POLLINATIONS_KEY to .env for unlimited batches.'}
              </p>
            </div>
          </aside>

          <div>
            <p className="sr-only" aria-live="polite">{statusMessage}</p>

            {items.length === 0 ? (
              <div className="rounded-2xl border border-primary/10 bg-white p-10 text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-primary">
                  <ImageIcon size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-primary">Your generated images will appear here</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                  Pick a job role, a scene and a style, then press Generate. Each image takes about 5–20 seconds.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((it) => (
                  <figure key={it.key} className="overflow-hidden rounded-2xl border border-primary/10 bg-white">
                    <div
                      className="relative bg-base"
                      style={{ aspectRatio: `${it.width} / ${it.height}` }}
                    >
                      {it.status === 'ready' && it.url && (
                        <img
                          src={it.url}
                          alt={shortAlt(it)}
                          className="size-full object-cover"
                        />
                      )}
                      {it.status === 'ready' && (
                        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">
                          AI-generated
                        </span>
                      )}
                      {it.status === 'loading' && (
                        <div className="grid size-full place-items-center text-sm text-slate-500">
                          <span className="inline-flex items-center gap-2">
                            <span className="size-2 animate-pulse rounded-full bg-brand-primary" aria-hidden="true" />
                            Generating…
                          </span>
                        </div>
                      )}
                      {it.status === 'error' && (
                        <div role="alert" className="grid size-full place-items-center p-4 text-center">
                          <div>
                            <AlertCircle size={20} className="mx-auto text-red-500" aria-hidden="true" />
                            <p className="mt-2 text-sm text-red-600">{it.error}</p>
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => dropItem(it.key)}
                        aria-label="Remove this image"
                        className={`absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/50 text-white hover:bg-black/70 ${FOCUS}`}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>

                    <figcaption className="space-y-2 p-3">
                      <p className="line-clamp-2 text-xs leading-5 text-slate-600" title={it.prompt}>
                        {it.prompt}
                      </p>
                      {it.status === 'ready' && (
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={it.url}
                            download={`${slug(it.role)}-${it.seed}.${extFrom(it.blob)}`}
                            className={`inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark ${FOCUS}`}
                          >
                            <Download size={13} aria-hidden="true" /> Download
                          </a>
                          <button
                            type="button"
                            onClick={() => save(it)}
                            disabled={it.saved || !!it.saveError}
                            className={`inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
                          >
                            <Save size={13} aria-hidden="true" />
                            {it.saved ? 'Saved' : it.saveError ? 'Save failed' : 'Save to gallery'}
                          </button>
                        </div>
                      )}
                      {it.saveError && (
                        <p role="alert" className="text-xs text-red-600">{it.saveError}</p>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {gallery.length > 0 && (
              <div className="mt-10">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-medium tracking-tight text-primary">Saved gallery</h2>
                  <button
                    type="button"
                    onClick={clearGallery}
                    className={`inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-accent ${FOCUS}`}
                  >
                    <Trash2 size={13} aria-hidden="true" /> Clear all
                  </button>
                </div>
                {storageWarning && (
                  <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                    {storageWarning}
                  </p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {gallery.map((g) => (
                    <a
                      key={g.key}
                      href={g.dataUrl}
                      download={`${slug(g.role)}-${String(g.key).slice(0, 6)}.${extFrom({ type: 'image/jpeg' })}`}
                      className={`group block overflow-hidden rounded-xl border border-primary/10 bg-white ${FOCUS}`}
                      title={g.prompt}
                    >
                      <img src={g.dataUrl} alt={shortAlt(g)} className="aspect-square w-full object-cover" />
                      <span className="block truncate px-2 py-1.5 text-xs text-slate-600">{g.role}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}