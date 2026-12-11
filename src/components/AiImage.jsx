import { useState } from 'react'
import { Image } from 'lucide-react'
import { buildAiImageUrl, seedFrom } from '../lib/aiImage'
import { SITE_IMAGES } from '../data/siteImages'

const IMAGE_FORMATS = ['webp', 'png', 'jpg', 'jpeg', 'svg', 'avif']

export default function AiImage({
  asset,
  prompt,
  width,
  height,
  style = 'photo',
  seed,
  alt,
  className = '',
  fallbackIcon: FallbackIcon = Image,
  badge = true,
  priority = false,
  onError,
}) {
  const [state, setState] = useState('loading')
  const [candidateIndex, setCandidateIndex] = useState(0)
  const [lastKey, setLastKey] = useState(`${asset ?? ''}|${prompt ?? ''}`)
  const currentKey = `${asset ?? ''}|${prompt ?? ''}`

  // Adjust state during render when props change. Doing this in useEffect
  // leaves the previous image's `ready` state and candidateIndex in place for
  // one render — a flash, and a stale candidateIndex tried against the new
  // asset. React supports this pattern explicitly for "adjusting state when
  // props change".
  if (lastKey !== currentKey) {
    setLastKey(currentKey)
    setState('loading')
    setCandidateIndex(0)
  }

  const meta = asset ? SITE_IMAGES[asset] : null
  const w = width ?? meta?.width ?? 800
  const h = height ?? meta?.height ?? 520

  const candidates = meta
    ? (() => {
        const base = `${import.meta.env.BASE_URL}ai/${asset}`
        const preferred = meta.format ? [meta.format] : []
        const formats = [...preferred, ...IMAGE_FORMATS.filter((f) => f !== meta.format)]
        return formats.map((f) => `${base}.${f}`)
      })()
    : []

  // No valid source if neither asset has a SITE_IMAGES entry nor prompt is set.
  const liveSrc =
    !meta && typeof prompt === 'string' && prompt.trim()
      ? buildAiImageUrl(prompt, {
          width: w,
          height: h,
          style,
          seed: seed ?? seedFrom(prompt),
        })
      : null
  const src = meta ? candidates[candidateIndex] : liveSrc
  const hasSource = Boolean(src)

  const altText = alt ?? meta?.prompt ?? prompt ?? ''

  const handleError = () => {
    if (meta && candidateIndex < candidates.length - 1) {
      setCandidateIndex((i) => i + 1)
      return
    }
    setState('error')
    onError?.()
  }

  // No source at all — render the fallback, never a broken <img>.
  if (!hasSource) {
    return (
      <div
        className={`ai-img error overflow-hidden ${className}`}
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        <div className="ai-img-fallback" aria-hidden="true">
          <FallbackIcon size={28} strokeWidth={1.6} />
        </div>
        {altText && <span className="sr-only">{altText}</span>}
      </div>
    )
  }

  return (
    <div
      className={`ai-img ${state} overflow-hidden ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
    >
      {state !== 'error' && (
        <img
          key={src}
          src={src}
          alt={altText}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={handleError}
        />
      )}
      {state === 'error' && (
        <>
          {altText && <span className="sr-only">{altText}</span>}
          <div className="ai-img-fallback" aria-hidden="true">
            <FallbackIcon size={28} strokeWidth={1.6} />
          </div>
        </>
      )}
      {badge && state === 'ready' && <span className="ai-badge">Illustrative image</span>}
    </div>
  )
}