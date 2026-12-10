import { useState } from 'react'
import { buildAiImageUrl, seedFrom } from '../lib/aiImage'
import { SITE_IMAGES } from '../data/siteImages'

// Shows an AI-generated image.
//  • asset="job-rn-icu" → pre-generated file from public/ai/ (fast, no API calls)
//  • prompt="..."       → generated live by the AI service (used by the AI Studio)
// Shows a shimmer while loading and a branded fallback if the image is unavailable.
export default function AiImage({ asset, prompt, width, height, style = 'photo', seed, alt, className = '', fallbackIcon = '🏥', badge = true, onError }) {
  const [state, setState] = useState('loading')
  const meta = asset ? SITE_IMAGES[asset] : null
  const w = width ?? meta?.width ?? 800
  const h = height ?? meta?.height ?? 520
  const src = meta
    ? `${import.meta.env.BASE_URL}ai/${asset}.jpg`
    : buildAiImageUrl(prompt, { width: w, height: h, style, seed: seed ?? seedFrom(prompt) })

  return (
    <div className={`ai-img ${state} ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      {state !== 'error' && (
        <img key={src} src={src} alt={alt ?? meta?.prompt ?? prompt} loading="lazy"
          onLoad={() => setState('ready')} onError={() => { setState('error'); onError?.() }} />
      )}
      {state === 'error' && <div className="ai-img-fallback" aria-hidden="true">{fallbackIcon}</div>}
      {badge && state === 'ready' && <span className="ai-badge">✨ AI generated</span>}
    </div>
  )
}
