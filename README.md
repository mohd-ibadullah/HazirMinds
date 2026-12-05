# hazirminds.ai

Marketing website for Hazirminds, built with [Astro](https://astro.build). Pages ship as static HTML; small vanilla TypeScript scripts power the interactive parts (hero flow, problem tabs, estimators, FAQ search, booking form).

## Requirements

- Node.js 18.20+ or 20+
- npm (or pnpm / yarn)

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in ./dist
npm run preview    # serve ./dist locally
```

## Project structure

```
src/
  layouts/Base.astro        <html>, <head>, header, footer
  components/               Shared UI: Header, Footer, Logo, Icon, Tile, FaqList, FaqSection, CtaBand, Breadcrumb
  components/home/          Home page sections with their own scripts
  data/site.ts              Navigation, services, contact details, legal links
  data/types.ts             Shared types
  styles/global.css         Design tokens, service colors and base styles
  pages/                    One file per route (index.astro = /)
api/lead.js                 Serverless function that emails booking form leads
public/                     favicons, og.png, robots.txt, llms.txt, Search Console files
```

## Design tokens

All colors, spacing and type sizes live in `src/styles/global.css` and match the Hazirminds Design System.

**Service colors (Vivid).** Each service owns one color. Add the class to any element and its children pick up `--tile`, `--tint` and `--wash`:

| Class | Service | Tile | Tint | Wash |
|---|---|---|---|---|
| `.c-rec` | AI Receptionist | #D5EDE3 | #0F6B57 | #E8F2EE |
| `.c-web` | AI-Powered Website, Custom Websites | #DBE8F7 | #2B5C8F | #EAF0F8 |
| `.c-com` | Automated Communications | #FBE0D6 | #A23E1E | #FBEEE7 |
| `.c-pipe` | Client Pipeline & Dashboard | #F8EACB | #8A5A00 | #FAF3E1 |
| `.c-infra` | Managed Infrastructure, Custom Integrations | #E6E0F5 | #5B3E9A | #F0ECF8 |

Brand green (`--green`) stays for buttons, links, focus rings and selected states.

## Routes

| Route | Page |
|---|---|
| / | Home |
| /services | Services overview |
| /ai-receptionist, /ai-powered-website, /automated-communications, /client-pipeline-dashboard, /managed-infrastructure | AI service pages |
| /custom-websites-mobile-apps, /custom-integrations-software | Custom work |
| /industries, /security, /pricing, /about, /see-it-in-action, /faq | Company and resources |
| /book-a-discovery-call | Booking form |
| /masjids, /masjids/faq | Masjids and Islamic centers |
| /privacy, /terms, /ai-disclosure, /accessibility, /free-website-terms | Legal |

## Search data

After editing pages, run `npm run lastmod` to refresh the sitemap dates. FAQ and breadcrumb structured data are generated from the page HTML at build time.

## Deploy

The site is hosted on Vercel. Pushing to `main` deploys it to https://hazirminds.ai.

## Booking form

The form on `/book-a-discovery-call` posts to `/api/lead` (`api/lead.js`), which sends the lead by email through [Resend](https://resend.com). Set these in Vercel → Project → Settings → Environment Variables:

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Required; without it the endpoint returns 503 |
| `LEAD_TO_EMAIL` | Where leads go (default contact@hazirminds.ai) |
| `LEAD_FROM_EMAIL` | Verified sender (default is Resend's onboarding sender) |

After sending, the visitor is told we'll email them to set a time. There is no scheduler yet.

`api/lead.php` is the equivalent for PHP hosting and is excluded from Vercel builds.

## Interactive demos

The sample demos (assistant chat, workflow preview, pipeline, call walkthrough, tool map, industry finder, service planner, product tour, estimators, opportunity finder, FAQ search, booking form) live in `src/components/demos/`:

- `templates/<Name>.html` — markup with `{{ path }}` holes, `<sc-if value="{{ x }}">` and `<sc-for list="{{ xs }}" as="x">`
- `logic/<Name>.js` — a small class with `state`, `setState()` and `renderVals()`, ported from the approved design files
- `<Name>.astro` — the mount point; `src/lib/dc-runtime.js` renders the template in the browser

To change a demo's copy, edit its template or the data arrays in its logic file.

## Open items

- [ ] Add a scheduler (Calendly, Cal.com or a CRM calendar) after the booking form
- [ ] Run the accessibility checklist and add any known limitations to /accessibility
- [ ] Optionally self-host Inter, Fraunces and Material Symbols instead of Google Fonts
- Pages converted from the designs keep their inline styles. Over time, move repeated patterns into the shared components in `src/components`.
