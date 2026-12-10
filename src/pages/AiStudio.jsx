import { useEffect, useState } from 'react'
import { DEPARTMENTS, JOBS, getJob } from '../data/jobs'
import { HOSPITAL } from '../data/hospital'
import { IMAGE_STYLES, POLLINATIONS_KEY, generateImage, toDataUrl } from '../lib/aiImage'

const SIZES = {
  landscape: { label: 'Landscape · job board banner', width: 1216, height: 684 },
  square: { label: 'Square · social post', width: 1024, height: 1024 },
  portrait: { label: 'Portrait · story / poster', width: 768, height: 1152 },
}
const SCENES = ['at work with patients', 'smiling team portrait', 'walking through a bright hospital corridor', 'during a training session', 'celebrating with colleagues']
const GALLERY_KEY = 'hospital-ai-gallery'
// Free tier: 1 image / 45 s per IP. With a key we can make a batch of 4 at once.
const BATCH = POLLINATIONS_KEY ? 4 : 1
const COOLDOWN = POLLINATIONS_KEY ? 0 : 46

const randomSeed = () => Math.floor(Math.random() * 1_000_000)
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)

export default function AiStudio() {
  const [roleId, setRoleId] = useState(JOBS[0].id)
  const [scene, setScene] = useState(SCENES[0])
  const [style, setStyle] = useState('photo')
  const [size, setSize] = useState('landscape')
  const [extra, setExtra] = useState('')
  const [items, setItems] = useState([])
  const [wait, setWait] = useState(0)
  const [gallery, setGallery] = useState(() => {
    try { return JSON.parse(localStorage.getItem(GALLERY_KEY)) ?? [] } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery.slice(0, 24))) } catch { /* storage full */ }
  }, [gallery])
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const role = getJob(roleId)
  const prompt = [`${role.title.replace(' — ', ' ')} ${scene}`, extra.trim()].filter(Boolean).join(', ')
  const { width, height } = SIZES[size]
  const busy = items.some((i) => i.status === 'loading')

  const patch = (key, p) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i)))

  const generate = () => {
    const batch = Array.from({ length: BATCH }, () => ({ key: crypto.randomUUID(), prompt, style, width, height, seed: randomSeed(), role: role.title, status: 'loading' }))
    setItems((list) => [...batch, ...list].slice(0, 12))
    batch.forEach(async (spec) => {
      try {
        const blob = await generateImage(spec.prompt, spec)
        patch(spec.key, { status: 'ready', blob, url: URL.createObjectURL(blob) })
      } catch (err) {
        patch(spec.key, { status: 'error', error: err.message })
        if (err.retryAfter) setWait(err.retryAfter + 1)
      }
    })
    setWait(COOLDOWN)
  }

  const save = async (item) => {
    if (gallery.some((g) => g.key === item.key)) return
    const dataUrl = await toDataUrl(item.blob)
    setGallery((g) => [{ key: item.key, prompt: item.prompt, role: item.role, dataUrl }, ...g])
    patch(item.key, { saved: true })
  }

  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">✨ For recruiters</span>
          <h1>AI Image Studio</h1>
          <p className="lead">Generate recruitment images for any job role at {HOSPITAL.short} — for job posts, social media and posters.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container studio">
          <aside className="card form studio-controls">
            <label>Job role
              <select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
                {DEPARTMENTS.map((d) => (
                  <optgroup key={d.id} label={d.name}>
                    {JOBS.filter((j) => j.department === d.id).map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>Scene
              <select value={scene} onChange={(e) => setScene(e.target.value)}>
                {SCENES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <fieldset>
              <legend>Style</legend>
              <div className="pill-group">
                {Object.keys(IMAGE_STYLES).map((s) => (
                  <button type="button" key={s} className={`pill ${style === s ? 'on' : ''}`} onClick={() => setStyle(s)}>{s}</button>
                ))}
              </div>
            </fieldset>
            <label>Format
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                {Object.entries(SIZES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
            <label>Extra details (optional)
              <textarea rows={3} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="e.g. night shift, warm lighting, teal scrubs" />
            </label>
            <div className="prompt-preview"><span className="small muted">Prompt</span><p>{prompt}</p></div>
            <button className="btn btn-primary btn-block" onClick={generate} disabled={busy || wait > 0}>
              {busy ? 'Generating…' : wait > 0 ? `Next image in ${wait}s` : `✨ Generate ${BATCH > 1 ? `${BATCH} images` : 'image'}`}
            </button>
            <p className="small muted">
              {POLLINATIONS_KEY
                ? 'Unlimited generation is enabled with your API key.'
                : 'Free mode: 1 image every 45 seconds. Add VITE_POLLINATIONS_KEY to .env for unlimited batches.'}
            </p>
          </aside>

          <div>
            {items.length === 0 ? (
              <div className="card empty studio-empty">
                <div className="dept-icon">🎨</div>
                <h3>Your generated images will appear here</h3>
                <p className="muted">Pick a job role, a scene and a style, then press Generate. Each image takes about 5–20 seconds.</p>
              </div>
            ) : (
              <div className={`studio-grid ${size}`}>
                {items.map((it) => (
                  <div key={it.key} className="studio-item">
                    <div className={`ai-img ${it.status === 'loading' ? 'loading' : 'ready'}`} style={{ aspectRatio: `${it.width} / ${it.height}` }}>
                      {it.status === 'ready' && <img src={it.url} alt={it.prompt} style={{ opacity: 1 }} />}
                      {it.status === 'ready' && <span className="ai-badge">✨ AI generated</span>}
                      {it.status === 'loading' && <div className="studio-msg">Generating…</div>}
                      {it.status === 'error' && <div className="studio-msg error-box">⚠️ {it.error}</div>}
                    </div>
                    {it.status === 'ready' && (
                      <div className="studio-actions">
                        <a className="btn btn-sm btn-primary" href={it.url} download={`${slug(it.role)}-${it.seed}.jpg`}>⬇ Download</a>
                        <button className="btn btn-sm btn-ghost" onClick={() => save(it)} disabled={it.saved}>{it.saved ? '★ Saved' : '☆ Save to gallery'}</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {gallery.length > 0 && (
              <div className="gallery">
                <div className="section-head">
                  <h2>Saved gallery</h2>
                  <button className="btn btn-ghost btn-sm" onClick={() => setGallery([])}>Clear</button>
                </div>
                <div className="gallery-grid">
                  {gallery.map((g) => (
                    <a key={g.key} href={g.dataUrl} download={`${slug(g.role)}.jpg`} className="gallery-item" title={`Download · ${g.prompt}`}>
                      <img src={g.dataUrl} alt={g.prompt} />
                      <span className="small">{g.role}</span>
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
