# Mao Seavik’s portfolio

The animated homepage uses Astro, GSAP, and Lenis. Next.js serves it at the root alongside the detailed profile, project archive, and API routes.

## Development

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The development command builds the Astro homepage before starting Next.js. After editing Astro components, run `npm run build:home` and refresh the page. For a production preview, run `npm run build` followed by `npm start`.

## Content

- `homepage/src/components/` contains the animated introduction, biography, skills, work gallery, personal photos, and contact scene.
- `lib/projects.js` supplies the projects for the homepage and the archive. Media is served from `public/images/`.
- `/profile` contains the full résumé, certificates, and experience. `/work` contains the searchable project archive.
- `/overview` provides the reduced-motion view. Visitors who prefer reduced motion can still choose the animated portfolio.

## Attribution

The animated homepage adapts Antoine Wodniack’s [AW-2025-Portfolio](https://github.com/AntoineW/AW-2025-Portfolio/tree/c33251d9337d21a957955afdcc2c9dbb41c67aba). The adaptation replaces the personal content, branding, contact details, and gallery media and integrates the homepage into this portfolio. The upstream homepage is licensed under [CC BY-NC 4.0](homepage/LICENSE.md).
