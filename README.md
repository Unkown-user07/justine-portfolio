# Justine Dave V. Aguirre — Developer Portfolio

Live site: **https://unkown-user07.github.io/justine-portfolio/**

Interactive portfolio for **Justine Dave V. Aguirre** (`@Unkown-user07`), a full-stack developer and EIM-certified electrical/solar technician based in **San Vicente, Matanao, Davao del Sur, Philippines**.

## Featured live deployments

- **[DSSC Feedback Consolidator](https://dssc-feedback-consolidator.onrender.com/)** — live feedback grouping and report tool on Render.
- **[SK Management System](https://sk-management-system.vercel.app/)** — live youth governance platform on Vercel.

## Highlights

- Branded session preloader, full-viewport section framing with soft desktop scroll-snap, and "Next Section" deck cues.
- Dark studio (`#0B1120`) and warm cream (`#FAF8F5`) themes.
- Interactive Arcade with three lazy-loaded canvas games: `GridGuard`, `KopiRush`, and `FirewallDefense`.
- Filterable Work showcase, scroll-drawn Experience timeline, skill-to-project Stack explorer, and a live developer Terminal.
- Desktop-only contextual cursor, kinetic marquee bands, subtle noise grain, ambient aura, and an opt-in Web Audio micro-toggle.
- Accessible and mobile-safe: passive listeners, rAF throttling, pointer/reduced-motion guards, and focus-trapped dialogs.

## Tech stack

- React 19 + Vite 7
- Tailwind CSS 4
- Framer Motion 12
- lucide-react + react-icons
- Web Audio API and Canvas (no external media assets)

## Getting started

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Structure

```
src/
  App.jsx                      layout, navigation, scroll-spy, overlays
  data/content.js              profile, projects, stack, repos, timeline
  lib/                         clipboard, inquiries, ATS CV text, skills
  hooks/                       theme, GitHub telemetry, UI audio, dialog, high scores
  components/                  Hero, Work, Arcade, Experience, Stack, Terminal, Contact
  components/arcade/           lazy-loaded GridGuard, KopiRush, FirewallDefense
```

## Assets

- Portrait: `public/picture.jpg`, served from the site root as `./picture.jpg`.
- Resume: `public/justine_Resume_v3.pdf`, served as `./justine_Resume_v3.pdf`.
- `vite.config.js` uses `base: './'`, so the build works on GitHub Pages under `/justine-portfolio/` and from a custom domain.

## GitHub telemetry

`src/hooks/useGitHubTelemetry.js` fetches public GitHub stats and caches them in `sessionStorage` for 10 minutes. Requests time out after 8 seconds. On failure the strip shows verified static data from `src/data/content.js`.

## Deployment

`.github/workflows/deploy.yml` builds `dist/` and deploys it to GitHub Pages on every push to `main`. In repository settings, set Pages → Source to **GitHub Actions**.
