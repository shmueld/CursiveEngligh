# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (localhost:5173)
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run deploy     # Build + push to gh-pages branch (requires git remote)
```

## Architecture

**Stack**: Vite + React 19, CSS Modules, react-i18next, hosted on GitHub Pages.

**Routing**: No router library — a single `page` state string in `App.jsx` controls which page component renders (`'home'`, `'read'`, `'write'`).

**i18n**: `src/i18n/index.js` initialises i18next with browser language detection. Translations live in `src/i18n/locales/en.json` and `he.json`. RTL layout for Hebrew is applied via `dir="rtl"` on the root div and individual page containers — not via a global CSS class.

**Letter data**: `src/data/letters.js` exports:
- `LETTERS` — array of `{ upper, lower }` for A–Z
- `STROKE_PATHS` — SVG path strings per letter, keyed by `letter.upper` → `{ upper: string[], lower: string[] }`. Each array entry is one stroke (one SVG `<path d="...">`) in draw order. Paths are normalised to a 200×200 viewBox.

**Write mode** (`src/pages/WritePage.jsx`):
- Phase 1 (`watch`): `StrokeAnimator` renders the stroke paths with CSS `strokeDashoffset` animation, one stroke at a time, sequenced with `setTimeout`. Stroke order numbers are rendered as `<circle>+<text>` at each path's start point.
- Phase 2 (`trace`): `TracingCanvas` (a `forwardRef` component) draws on a `<canvas>` with mouse and touch events. The parent calls `traceRef.current.clear()` from the Clear button. Canvas auto-clears on letter/case change via `useEffect`.

**Read mode** (`src/pages/ReadPage.jsx`): Three self-contained exercise components (`Flashcards`, `Quiz`, `Matching`) rendered based on a `mode` state tab switcher. The Matching game uses two independently shuffled column arrays for cursive vs. printed letters.

**Styling**: Global design tokens in `src/index.css` (CSS variables: `--cream`, `--ink`, `--sepia`, `--gold`, etc.). Utility classes `.paper-card`, `.btn-ink`, `.btn-ghost`, `.btn-gold` are global. Per-component styles use CSS Modules (`.module.css` files alongside each component/page).

**GitHub Pages**: `vite.config.js` sets `base: '/CursiveEngligh/'`. If the repo name changes or a custom domain is used, update `base` to `'/'`.
