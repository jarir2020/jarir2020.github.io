# jarir2020.github.io

Personal developer portfolio and technical notes site. Static SPA built with **Vite + React 18 + Alpine.js + TailwindCSS v4**, deployed to GitHub Pages.

## Stack

- **Vite + React 18** — static SPA build
- **TailwindCSS v4** — utility styling and custom prose rules
- **Alpine.js** — lightweight DOM interactions
- **react-router-dom (`BrowserRouter`)** — clean URL routing with GitHub Pages `404.html` SPA fallback
- **react-markdown + remark-gfm** — markdown blog rendering
- **lucide-react** — icons
- **Data layer:** static JSON + markdown files in `src/data/`
- **Deploy:** GitHub Actions → GitHub Pages

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

The build step copies `dist/index.html` to `dist/404.html` so direct route refreshes resolve cleanly on GitHub Pages.

## Project Structure

```text
src/
├── components/   Shared UI (Nav, Footer, ProjectCard, ...)
├── data/         JSON content + markdown articles
│   └── posts/    Article bodies
├── lib/          Client utilities (theme, SEO, helpers)
├── pages/        Route views
├── App.jsx
├── main.jsx
└── index.css     Tailwind v4 + typography styles
```

## Updating Content

| Section | Source File |
|---|---|
| Profile / bio / links | `src/data/profile.json` |
| Projects | `src/data/projects.json` |
| Work history | `src/data/work.json` |
| Articles | `src/data/blog.json` + `src/data/posts/<slug>.md` |
