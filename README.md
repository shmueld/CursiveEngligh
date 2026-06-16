# Cursive English

An interactive web app for learning cursive English handwriting — covering all 26 letters (upper and lower case) with animated stroke guides and tracing practice.

Live: [shmulik.github.io/CursiveEngligh](https://shmulik.github.io/CursiveEngligh/)

## Features

- **Read mode** — Flashcards, quiz, and letter-matching exercises
- **Write mode** — Animated stroke-order guide followed by canvas tracing practice
- **Bilingual UI** — English and Hebrew (auto-detected from browser language)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run deploy` | Build and push to `gh-pages` branch |

## Tech stack

- [Vite](https://vitejs.dev/) + [React 19](https://react.dev/)
- [react-i18next](https://react.i18next.com/) for internationalisation
- CSS Modules for component-scoped styles
- Hosted on GitHub Pages

