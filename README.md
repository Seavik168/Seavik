# Mao Seavik’s Portfolio

Next.js portfolio at `/`, searchable project archive at `/work` (aliased at `/projects`), and live GitHub contribution activity via `/api/github-contributions`.

## Development

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` followed by `npm start`.

## Architecture

- `app/page.jsx`, `components/Portfolio.jsx`, `app/portfolio.css`, and `app/backdrop.css` power the main Software Engineering portfolio, animated coding desk (`components/DeskScene.jsx`), and live coding workbench (`components/CodeWorkbench.jsx`).
- `components/About.jsx`, `components/Activity.jsx`, `components/ClaudePixelIcons.jsx`, and `app/about.css` define the biography, live GitHub activity graph, and animated Claude AI 2D pixel mascot icons.
- `components/Organizations.jsx` and `app/organizations.css` showcase partner organizations and technology stack.
- `components/SelectedProjects.jsx`, `app/work/page.jsx`, and `lib/projects.js` power the featured projects showcase and full archive.
- `data/profile.js` and `data/certificates.js` store experience, education, skills, organizations, and certificates. Static assets live in `public/`.
- Typography uses self-hosted variable `Inter`, `Plus Jakarta Sans`, and `JetBrains Mono` loaded via `next/font/google` in `app/layout.jsx`.

## Attribution

An earlier layout foundation adapted Antoine Wodniack’s [AW-2025-Portfolio](https://github.com/AntoineW/AW-2025-Portfolio/tree/c33251d9337d21a957955afdcc2c9dbb41c67aba) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
