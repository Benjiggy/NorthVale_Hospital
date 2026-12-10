// Generates every site image with AI and saves it to public/ai/<key>.jpg.
// Usage:  npm run images            (skips images that already exist)
//         npm run images -- --force (regenerates everything)
// Without a key the free tier allows ~1 image / 45 s, so a full run takes ~25 min.
// Set POLLINATIONS_KEY (secret sk_ or publishable pk_ key) in your env for fast, unlimited runs.
import { mkdir, writeFile, access } from 'node:fs/promises'
import { SITE_IMAGES } from '../src/data/siteImages.js'
import { fullPrompt } from '../src/lib/aiImage.js'

const OUT = new URL('../public/ai/', import.meta.url)
const KEY = process.env.POLLINATIONS_KEY ?? ''
const force = process.argv.includes('--force')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function urlFor({ prompt, width, height, seed }) {
  const params = new URLSearchParams({ width, height, seed, nologo: 'true' })
  const text = encodeURIComponent(fullPrompt(prompt))
  return KEY ? `https://gen.pollinations.ai/image/${text}?${params}` : `https://image.pollinations.ai/prompt/${text}?${params}`
}

await mkdir(OUT, { recursive: true })
const entries = Object.entries(SITE_IMAGES)
let done = 0
for (const [key, spec] of entries) {
  const file = new URL(`${key}.jpg`, OUT)
  done++
  if (!force) { try { await access(file); console.log(`[${done}/${entries.length}] skip ${key} (exists)`); continue } catch {} }
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const res = await fetch(urlFor(spec), { headers: KEY ? { Authorization: `Bearer ${KEY}` } : {} })
      const type = res.headers.get('content-type') ?? ''
      if (res.ok && type.startsWith('image/')) {
        await writeFile(file, Buffer.from(await res.arrayBuffer()))
        console.log(`[${done}/${entries.length}] ✓ ${key}`)
        break
      }
      const wait = Number(res.headers.get('retry-after') ?? 45) + 2
      console.log(`[${done}/${entries.length}] ${key}: HTTP ${res.status}, retrying in ${wait}s`)
      await sleep(wait * 1000)
    } catch (err) {
      console.log(`[${done}/${entries.length}] ${key}: ${err.message}, retrying in 20s`)
      await sleep(20000)
    }
  }
  if (!KEY) await sleep(46000) // respect the free-tier rate limit
}
console.log('Done.')
