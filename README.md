# Northvale General Hospital — Careers site

A React + Vite recruitment website for a hospital.

## Features
- **Home** — hero with job search, stats, departments, featured roles, benefits, staff testimonials.
- **Open Roles** (`/jobs`) — 20 job roles across 8 departments, with keyword search, filters (department, type, level, shift) and sorting. Filters live in the URL so searches can be shared.
- **Job detail** (`/jobs/:id`) — responsibilities, requirements, salary, benefits, related roles.
- **Apply** (`/apply`, `/apply/:id`) — 4-step application form with a grouped dropdown of every job role, validation, CV upload and review.
- **Departments** (`/departments`) — each department with its roles.
- **AI Image Studio** (`/ai-studio`) — recruiters generate recruitment images for any job role (style, scene, format), open/copy them, and save a gallery.
- **Recruiter Dashboard** (`/applications`) — pipeline counts, search/filter, status changes, delete, CSV export.
- **Contact** page and 404 page. Fully responsive.

## AI-generated images
Every picture on the site is AI generated from a text prompt with [Pollinations.ai](https://pollinations.ai).

- **Site images** are generated once and saved to `public/ai/*.jpg`, so pages load instantly:
  `npm run images` (skips existing files; `npm run images -- --force` regenerates all).
  Prompts live in `src/data/jobs.js` (one per job role and department) and `src/data/siteImages.js`.
- **AI Image Studio** generates new images live in the browser, with Download and Save-to-gallery.
- Free tier: 1 image every 45 s per IP, lower-quality model, small watermark. For better quality and no limit,
  get a key at https://enter.pollinations.ai, copy `.env.example` to `.env` and set `VITE_POLLINATIONS_KEY`
  (and `POLLINATIONS_KEY` in your shell for `npm run images`).

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Customise
- Hospital name, contact details, stats, benefits: `src/data/hospital.js`
- Job roles and departments: `src/data/jobs.js`
- Colours: CSS variables at the top of `src/styles.css`
- Applications are saved in the browser's localStorage (demo). Replace the functions in `src/lib/applications.js` with API calls to use a real backend.

When deploying to a static host, configure a fallback to `index.html` so routes like `/jobs/rn-icu` work on refresh.
