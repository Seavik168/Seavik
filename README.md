# Mao Seavik — Software Engineer Portfolio Template

[![Live Demo](https://img.shields.io/badge/Live%20Demo-seavik.site-000000?style=flat-square&logo=vercel)](https://www.seavik.site/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react)](https://react.dev/)
[![GitHub stars](https://img.shields.io/github/stars/Seavik168/Seavik?style=flat-square&color=d4845a)](https://github.com/Seavik168/Seavik/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Seavik168/Seavik?style=flat-square)](https://github.com/Seavik168/Seavik/network/members)

A fast, open-source **Software Engineer portfolio template** built with Next.js 14 — featuring a draggable cover, a project carousel, a live GitHub contributions calendar, an interactive coding workbench, and dark and light themes.

> **Live site:** [https://www.seavik.site/](https://www.seavik.site/)
>
> **Like this template?** Click **Use this template** (or fork the repo) and please consider leaving a **Star** — it helps other developers discover the project!

---

## Features

- **Section navigation** — A sticky header tracks the current section and reading progress. The contact panel offers email, one-click copy, and a message form.
- **Interactive cover** — The handwritten signature settles into the title. Click the signature to replay it. Move over the wordmark to bend the letters, chrome ring and surrounding lines together. The ring uses WebGL 2 with a static image fallback.
- **Resizable title** — Drag a handle to resize the title from 74% to 110%. Double-click the lower-right handle to reset it. Keyboard users can focus that handle, resize with the arrow keys and press Enter to reset.
- **Interactive portrait and contact lettering** — Move across the dots to scatter them, or tap the portrait to see the original photograph. Enable Reduce Motion on your device for a still layout.
- **Live GitHub Contributions Graph** — Server-side `/api/github-contributions` route supporting real-time GitHub GraphQL (`GITHUB_TOKEN`) with automatic public HTML & JSON fallbacks.
- **Interactive Coding Workbench & Project Showcase** — Live tabbed code preview (`components/CodeWorkbench.jsx`), a swipeable carousel and filterable project grid (`/`), and a dedicated **Products & AI Services** page (`/services`).
- **Tactile Web Audio UI Sounds** — Crisp procedural clicks, toggles, signature audio, and mute control (`lib/sound.js`) with zero external audio files.
- **Music deck** — Drag a 3D song card onto the scanner at `/music`, tap it, or use Enter or Space. The player loads audio on demand and draws a live spectrum during playback.
- **Charcoal & Light Themes** — Instant theme toggle (`components/ThemeProvider.jsx`) with `Manrope`, `Poppins`, `Mrs Saint Delafield`, and `JetBrains Mono` served by Next.js.
- **Mobile & iPadOS Optimized** — Smooth responsive layouts, touch gestures, and WebKit-safe animations.

---

## Customize the music deck

Each entry in `data/music.js` defines a collector NFC song card (`title`, `artist`, accent `color`, Spotify `spotifyId`/`url`, high-res album `image`, and CORS-enabled `audioUrl`, or local files under `public/music/`). The six featured Spotify cards (*Blinding Lights*, *Die With A Smile*, *Birds of a Feather*, *Sunflower*, *Heat Waves*, and *Yellow*) play directly on the hardware deck with a live FFT spectrum visualizer and zero external embeds.

Playback stops when you leave the deck. Visitors can also search songs (full-length audio tracks from Audius + instant audio previews, or Spotify catalog search when `SPOTIFY_CLIENT_ID` & `SPOTIFY_CLIENT_SECRET` are set), paste any Spotify track link to mint a card that plays audio directly on the hardware deck, or load a full audio file from their device. With the dev server running and Playwright available, run `npm run test:music:browser` to check scanning and playback.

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

# Optional: Spotify Web API credentials (https://developer.spotify.com/dashboard)
# Enables live Spotify catalog search on /music (without these, song search
# automatically returns playable audio tracks and pasted Spotify links work via oEmbed).
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_MARKET=KH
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

Run `npm run test:portfolio:browser` with Playwright available and the local server running. The checks use `PORTFOLIO_URL` (default `http://127.0.0.1:3000`) and mock the clipboard and contact endpoint.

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
| Cover, signature and technology icons | `components/Cover.jsx`, `app/cover.css`, `lib/contourLens.js`, `lib/liquidRing.js` |
| Particle effects | `components/ParticleSurface.jsx` |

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

The cover, typography, project carousel, and contact layout take visual inspiration from [Adham Al-Rifaie’s portfolio](https://adham-al-rifaie-portfolio.vercel.app/).

An earlier layout foundation adapted Antoine Wodniack’s [AW-2025-Portfolio](https://github.com/AntoineW/AW-2025-Portfolio/tree/c33251d9337d21a957955afdcc2c9dbb41c67aba) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
