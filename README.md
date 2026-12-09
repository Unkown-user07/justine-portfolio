# Justine Aguirre — Developer Portfolio

Animated Bento-grid developer portfolio for **Justine Aguirre** (`@Unkown-user07`).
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

`vite.config.js` uses `base: './'`, so `dist/` works from a custom domain or a
GitHub Pages subpath (`https://unkown-user07.github.io/justine-portfolio/`).
