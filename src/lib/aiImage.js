// AI image generation via Pollinations.ai (text-to-image).
//
// • Site images are generated ONCE by `npm run images` and saved to public/ai/*.jpg,
//   so visitors never wait for generation (see scripts/generate-images.mjs).
// • The AI Image Studio generates images live in the browser.
//   Free tier: 1 image every ~45 s per visitor IP. For unlimited generation, create a
//   publishable key at https://enter.pollinations.ai and put it in `.env`:
//       VITE_POLLINATIONS_KEY=pk_xxxxxxxx
//
// Swap buildAiImageUrl for another provider (OpenAI, Stability, Replicate…) if you prefer.

export const POLLINATIONS_KEY = import.meta.env?.VITE_POLLINATIONS_KEY ?? ''

export const IMAGE_STYLES = {
  photo: 'professional editorial photograph, natural soft lighting, shallow depth of field, 35mm, high detail',
  illustration: 'modern flat vector illustration, clean shapes, soft teal and white palette, friendly',
  cinematic: 'cinematic wide shot, dramatic lighting, film still, rich colors, ultra detailed',
  poster: 'bold recruitment poster design, strong composition, minimal typography space, vibrant',
}

export function fullPrompt(prompt, style = 'photo') {
  return `${prompt}, ${IMAGE_STYLES[style] ?? style}, modern hospital, diverse staff`
}

export function buildAiImageUrl(prompt, { width = 800, height = 520, seed = 7, style = 'photo', key = POLLINATIONS_KEY } = {}) {
  const params = new URLSearchParams({ width: String(width), height: String(height), seed: String(seed), nologo: 'true' })
  const text = encodeURIComponent(fullPrompt(prompt, style))
  if (key) {
    params.set('key', key)
    return `https://gen.pollinations.ai/image/${text}?${params}`
  }
  return `https://image.pollinations.ai/prompt/${text}?${params}`
}

export function seedFrom(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0
  return h % 100000
}

// Generates one image and returns a Blob. Throws an Error with a readable message on failure
// (e.g. the free-tier rate limit), so the UI can explain what happened.
export async function generateImage(prompt, opts) {
  const res = await fetch(buildAiImageUrl(prompt, opts))
  const type = res.headers.get('content-type') ?? ''
  if (res.ok && type.startsWith('image/')) return res.blob()
  let message = `The image service returned HTTP ${res.status}.`
  try { message = (await res.json())?.error?.message ?? message } catch { /* not JSON */ }
  const err = new Error(message)
  err.retryAfter = Number(res.headers.get('retry-after')) || null
  throw err
}

// Shrinks an image blob to a JPEG data URL (for saving in localStorage).
export function toDataUrl(blob, maxSide = 800) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = Object.assign(document.createElement('canvas'), { width: img.width * scale, height: img.height * scale })
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(blob)
  })
}
