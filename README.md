# Martin Zhong — Pool Portfolio

Martin Zhong's personal portfolio. The homepage is an interactive WebGL swimming pool: branded cushions lead to five case studies, a glass sphere leads to the SHING CIVITAS research case, a paper boat leads to About, a swim ring leads to Life, and a few small toys drift around for company.

Built with React (static rendering), TypeScript, esbuild and Three.js. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it works, [docs/MOBILE_TESTING.md](docs/MOBILE_TESTING.md) for testing on a real phone, [docs/INCIDENTS.md](docs/INCIDENTS.md) for known failures, and [AGENTS.md](AGENTS.md) for contribution rules.

English keeps the existing URLs; Simplified Chinese is available under `/zh/`.
The header's 中文 / EN switch keeps the current page and saves an explicit choice.

## Getting started

Requires Node 20.10 or newer.

```powershell
npm ci
npm run dev
```

Open `http://localhost:4321/`. Editing files in `src/` or `public/` rebuilds and reloads the page.

Add `?pool=static` to the URL to see the fallback used without WebGL. Opening HTML files directly with `file://` is not supported, because routes and assets use site-root URLs.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve `dist/` on port 4321 |
| `npm run typecheck` | TypeScript checks |
| `npm test` | Typecheck, build and content checks |
| `npm run test:e2e` | Real-browser acceptance tests |
| `npm run test:about` | About page layout checks |
| `npm run test:mobile` | Phone layout, touch and flicker checks |
| `npm run test:v62:source` | Source-level content checks |
| `npm run capture` | Screenshots to `test-results/capture/` |

The browser scripts need Chromium once (`npx playwright install chromium`) and a fresh `npm run build`. `npm run capture -- --pages --gpu` includes the inner pages and uses your GPU.

## Project structure

```text
src/
  pages/        Home, About, Work, Life, 404 and the six case studies
  components/   Document layout, cards, case-study parts
  data/         All editable content
  pool/         The WebGL pool: engine, shaders, floats, layout
  client/       Browser entry points
  ssg/          Route table and static renderer
  styles/       main.css
public/         Images, fonts and licences, copied as they are
scripts/        Build, dev server and tests
docs/           Architecture notes, design references, screenshots
```

## Editing content

- `src/data/site.ts`: links, production origin, role preferences. A `null` link stays hidden.
- `src/data/locales/`: reviewed Simplified Chinese copy, including the shared pool catalog. See [docs/LOCALIZATION.md](docs/LOCALIZATION.md) for bilingual authoring and QA.
- `src/data/about.ts`: strengths, Life activities, photos, hiking regions and the About collage images.
- `scripts/fixtures/about-story.md`: Martin's approved About essay. Edit it, then run `node scripts/gen-story.mjs` to regenerate `src/data/story.ts`.
- `src/data/projects.ts`: the six projects and their card text; `src/data/shing.ts` holds the SHING CIVITAS page copy.
- `src/data/testimonials.ts`: the two authorised excerpts. `consent: false` stops one rendering.
- `src/data/artifacts.ts`: optional medical booklet originals.
- `src/pool/layout.ts`: where each float and toy sits, in landscape and portrait.

## Deployment

The site is designed for Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 20.10 or newer

The build generates the `_headers` (security policy, caching) and `_redirects` files Cloudflare reads. The repository contains no Cloudflare configuration, so confirm these settings in the Cloudflare dashboard. Deploy only with Martin's approval.

`dist/` is tracked in git for historical reasons, so it can fall behind the source. Treat `npm run build` as the only source of `dist/`.

## Before launch

- `site.origin` is `https://martin.adapttochina.com`; the Cloudflare Pages URL remains accessible, with SEO metadata pointing at the preferred origin.
- Confirm third-party permission for the group photos on the Life page.
- Unconfirmed account links stay hidden until supplied.
- Work through [CONTENT_TODO.md](CONTENT_TODO.md).

`QA_REPORT*.md` and `VISUAL_QUALITY_NOTES.md` are historical records of earlier versions.
