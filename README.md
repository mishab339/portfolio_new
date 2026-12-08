# Portfolio — Muhammed Mishab P

A personal portfolio for Muhammed Mishab P, backend developer. Dark, glassy, and built around a
black / green / red palette, with the projects presented in a touch-draggable circular orbit.

## Stack

- React 18 + TypeScript
- Vite 5
- Hand-written CSS (no UI framework)

## Getting started

```bash
npm install
npm run dev
```

The dev server runs on <http://127.0.0.1:5173/>.

## Build

```bash
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
```

## Structure

```
src/
  data.ts            # all portfolio content (profile, skills, projects, experience, credentials)
  App.tsx            # page composition, aurora background, nav and social rail
  styles.css         # full theme: tokens, layout, orbit carousel, responsive breakpoints
  components/        # Nav, Reveal (scroll animations)
  sections/          # Hero, About, Skills, Work (orbit carousel), Experience, Contact
```

All copy lives in `src/data.ts`, so content edits only need to happen in one place.

## Contact

- Email: mishabpmuhammed62@gmail.com
- GitHub: [github.com/mishab339](https://github.com/mishab339)
- LinkedIn: [in/muhammed-mishab-p](https://linkedin.com/in/muhammed-mishab-p)
