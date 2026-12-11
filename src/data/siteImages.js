// Every AI image used on the site. Pre-generated assets may use jpg, png, svg, avif, or webp.
import { JOBS, DEPARTMENTS } from './jobs.js'
import { TESTIMONIALS } from './hospital.js'

export const SITE_IMAGES = {
  hero: { prompt: 'diverse team of smiling doctors and nurses standing together in a bright modern hospital lobby', width: 896, height: 896, seed: 4211, format: 'webp' },
  mentor: { prompt: 'experienced nurse mentoring a young nursing graduate on a hospital ward, warm atmosphere', width: 896, height: 704, seed: 88, format: 'webp' },
  contact: { prompt: 'friendly hospital recruitment team at a careers fair booth', width: 896, height: 576, seed: 515 },
  ...Object.fromEntries(TESTIMONIALS.map((t, i) => [`avatar-${i}`, { prompt: `portrait headshot of a ${t.role.toLowerCase()} in hospital uniform, friendly smile, plain background`, width: 256, height: 256, seed: 300 + i }])),
  ...Object.fromEntries(DEPARTMENTS.map((d) => [`dept-${d.id}`, { prompt: d.prompt, width: 768, height: 512, seed: 21 }])),
  ...Object.fromEntries(JOBS.map((j) => [`job-${j.id}`, { prompt: j.prompt, width: 1024, height: 576, seed: 42 }])),
}
