# Mao Seavik — Software Engineer Portfolio Template

[![Live Demo](https://img.shields.io/badge/Live%20Demo-seavik.site-000000?style=flat-square&logo=vercel)](https://www.seavik.site/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react)](https://react.dev/)
[![GitHub stars](https://img.shields.io/github/stars/Seavik168/Seavik?style=flat-square&color=d4845a)](https://github.com/Seavik168/Seavik/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Seavik168/Seavik?style=flat-square)](https://github.com/Seavik168/Seavik/network/members)

A fast, open-source **Software Engineer portfolio template** built with Next.js 14 — featuring procedural zero-dependency Clawd SVG animations, a live real-time GitHub contributions calendar, an interactive coding workbench, tactile Web Audio UI sound effects, and a pure-black dark / crisp light theme.

> **Live site:** [https://www.seavik.site/](https://www.seavik.site/)
>
> **Like this template?** Click **Use this template** (or fork the repo) and please consider leaving a **Star** — it helps other developers discover the project!

---

## Features

- **Bottom navigation** — Four primary actions stay visible alongside More, which opens additional links and sound and theme controls.
- **Procedural Clawd SVG Animations** — A hero wordmark runner (`lib/clawdRunner.js`) and interactive 2D pixel engineering scenes with automatic `prefers-reduced-motion` and off-screen pausing.
- **Live GitHub Contributions Graph** — Server-side `/api/github-contributions` route supporting real-time GitHub GraphQL (`GITHUB_TOKEN`) with automatic public HTML & JSON fallbacks.
- **Interactive Coding Workbench & Project Showcase** — Live tabbed code preview (`components/CodeWorkbench.jsx`), interactive project folders (`/`), and a dedicated **Products & AI Services** page (`/services`).
- **Tactile Web Audio UI Sounds** — Crisp procedural clicks, toggles, signature audio, and mute control (`lib/sound.js`) with zero external audio files.
- **Pure-Black Dark & Light Themes** — Instant theme toggle (`components/ThemeProvider.jsx`) with self-hosted variable `Inter`, `Plus Jakarta Sans`, and `JetBrains Mono` typography.
- **Mobile & iPadOS Optimized** — Smooth responsive layouts, touch gestures, and WebKit-safe animations.

---

## Use This Template

### 1. Create your copy

Click the green **[Use this template](https://github.com/Seavik168/Seavik/generate)** button at the top of this repository, or clone it directly:

```bash
git clone https://github.com/Seavik168/Seavik.git my-portfolio
cd my-portfolio
npm ci
```

### 2. Configure environment variables (optional)

Create a `.env.local` file in the project root to connect your live GitHub contributions calendar:

```bash
GITHUB_USERNAME=your-github-username
# Optional: GitHub personal access token (read:user) for instant GraphQL updates
GITHUB_TOKEN=your-github-token
```

> Without `GITHUB_TOKEN`, the portfolio automatically falls back to live public GitHub contributions.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To test a production build:

```bash
npm run build
npm start
```

---

## Quick Customization Guide

| What to customize | File(s) |
| --- | --- |
| Name, role, links, email, résumé path | `components/Portfolio.jsx`, `app/layout.jsx` |
| Services, starting prices & add-ons | `data/services.js`, `components/ServicesStore.jsx` |
| Bio, focus pillars, portrait photos | `components/About.jsx`, `public/images/about/` |
| Experience, education, skills, organizations | `data/profile.js` |
| Featured & archive projects | `lib/projects.js`, `public/images/` |
| Certificates | `data/certificates.js` |
| GitHub activity default username | `lib/github.js` (or `GITHUB_USERNAME` env var) |
| Contact form endpoint | `components/ContactForm.jsx` |
| Résumé / CV PDF | `public/resume/Mao Seavik_Resume.pdf` |
| Navigation links and controls | `components/SiteMenu.jsx`, `app/portfolio.css` |
| Clawd SVG runner | `lib/clawdRunner.js`, `components/HeroNameMascot.jsx` |

---

## Deploy on Vercel

1. Push your repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new) (Next.js is detected automatically).
3. Add `GITHUB_USERNAME` (and optionally `GITHUB_TOKEN`) under **Project Settings → Environment Variables**.
4. Deploy — every push to `main` redeploys automatically.

---

## Support & Community

- **Star this repo** if you use it as inspiration or as your portfolio template!
- Have questions about customizing the template? Open a topic in **[GitHub Discussions](https://github.com/Seavik168/Seavik/discussions)**.

---

## Attribution

An earlier layout foundation adapted Antoine Wodniack’s [AW-2025-Portfolio](https://github.com/AntoineW/AW-2025-Portfolio/tree/c33251d9337d21a957955afdcc2c9dbb41c67aba) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
