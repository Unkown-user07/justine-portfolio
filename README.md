# Justine Dave V. Aguirre — Developer Portfolio

Animated Bento-grid developer portfolio for **Justine Dave V. Aguirre** (`@Unkown-user07`), full stack software developer and electrical/solar systems technician.
Built with React, Tailwind CSS and Framer Motion, with live GitHub profile data and a graceful offline fallback.

## Stack

- React 19 + Vite 7
- Tailwind CSS 4
- Framer Motion 12 (GPU-friendly transforms, `prefers-reduced-motion` support)
- lucide-react + react-icons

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
  App.jsx                 layout, navigation, scroll-spy, overlays
  data/content.js         profile, projects, stack, repos, verified fallbacks
  lib/github.js           GitHub REST fetching (cache, timeout, rate-limit guard)
  lib/inquiries.js        contact inquiry persistence
  lib/clipboard.js        clipboard copy with legacy fallback
  hooks/useGitHubData.js  live profile/repos with instant fallback state
  hooks/useDialog.js      focus trap, Escape, scroll lock, focus restore
  components/             sidebar, hero, marquee, cards, drawers, toasts
```

## Live GitHub data

`src/lib/github.js` calls `https://api.github.com/users/Unkown-user07` and the
repositories endpoint, then caches the result in `sessionStorage` for 10 minutes.

- Requests time out after 8 seconds.
- A free `/rate_limit` preflight avoids 403 noise when the unauthenticated hourly
  quota (60 requests/IP) is exhausted.
- On any failure the verified local data in `src/data/content.js` is shown instead,
  and the card marks the source as `cached`.

## Resume & photo

- Drop the portrait at `public/picture.jpg`; the sidebar/header use it automatically and fall back to the GitHub avatar if it is missing.
- `public/justine_Resume_v3.pdf` powers the “Download Resume” buttons (regenerate or replace this file with the final CV).

## Content notes

- Projects without a public repository (`Viral Autoposter`, `Faculty Feedback
  Consolidator`, `PMS Prototype`, `BeanHub`) link to the GitHub profile, never `#`.
- LinkedIn and Facebook have no confirmed profile URLs yet, so they fall back to
  GitHub. Update `SOCIALS` in `src/data/content.js` when those exist.
- Contribution totals and the heatmap are verified static fallbacks (GitHub's REST
  API does not expose the contribution calendar without authentication).
- The contact form persists inquiries to `localStorage`
  (`freebuff.portfolio.inquiries`) and shows a confirmation toast.

## Deployment

`.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on every
push to `main`. In the repository settings, set Pages → Source to **GitHub Actions**.

`vite.config.js` uses `base: './'`, so the same build also works from a custom domain
or the Pages subpath (`https://unkown-user07.github.io/justine-portfolio/`).
