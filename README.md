<div align="center">

# Hey! I am Elena Aguayo 👩🏻‍💻
### Personal portfolio · Astro · ES/EN · GitHub Pages

Personal portfolio (static site) built with **Astro** in Spanish and English, and published with **GitHub Pages**.

<p>
  <a href="https://aguayoe.github.io/mi-portfolio/" target="_blank">
    <img alt="Demo" src="https://img.shields.io/badge/🌐%20Demo-GitHub%20Pages-22d3ee?style=for-the-badge" />
  </a>
</p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Active-16a34a?style=for-the-badge" />
  <img alt="Type" src="https://img.shields.io/badge/Type-Static%20Site-111827?style=for-the-badge" />
</p>

<p>
  <a href="https://github.com/aguayoe" target="_blank">
    <img alt="GitHub" src="https://img.shields.io/badge/GitHub-aguayoe-111827?style=for-the-badge&logo=github" />
  </a>
  <a href="https://www.linkedin.com/in/elenaguayo/" target="_blank">
    <img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-elenaguayo-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" />
  </a>
  <a href="https://orcid.org/0009-0005-8143-0428" target="_blank">
    <img alt="ORCID" src="https://img.shields.io/badge/ORCID-0009--0005--8143--0428-A6CE39?style=for-the-badge&logo=orcid&logoColor=white" />
  </a>
  <a href="https://scholar.google.com/citations?user=sicaUKgAAAAJ&hl=es" target="_blank">
    <img alt="Google Scholar" src="https://img.shields.io/badge/Google%20Scholar-Profile-4285F4?style=for-the-badge&logo=googlescholar&logoColor=white" />
  </a>
  <a href="mailto:elena.aguayo@cchs.csic.es">
    <img alt="Email" src="https://img.shields.io/badge/Email-elena.aguayo%40cchs.csic.es-334155?style=for-the-badge&logo=gmail&logoColor=white" />
  </a>
</p>

</div>

---

## What's inside
- Static portfolio site built with **Astro** (no client framework): Spanish at `/`, English at `/en/`
- Interactive knowledge graph of projects, publications, institutions and skills (lightweight canvas, no three.js)
- Projects catalogue, publications with BibTeX, timeline of talks and posters, courses grouped by theme
- Structured data (JSON-LD, schema.org) and Google Scholar citation metadata
- Deployment with **GitHub Pages** through GitHub Actions

## Structure
- `src/pages/` — `index.astro` (ES) and `en/index.astro` (EN)
- `src/components/` — page sections; `src/layouts/Layout.astro` — `<head>`, metadata and JSON-LD
- `src/i18n/` — all bilingual content (`es.ts`, `en.ts`)
- `src/data/` — knowledge graph and JSON-LD data
- `src/scripts/` — graph renderer and site scripts
- `src/styles/global.css` — design tokens and styles
- `src/assets/` — self-hosted fonts (Inter, JetBrains Mono · OFL) and images
- `public/` — avatar (stable URL for Open Graph and JSON-LD)
- `design/` — design mockups

## How to view the site
- Demo: `https://aguayoe.github.io/mi-portfolio/`

## Run locally
```bash
npm install
npm run dev       # http://localhost:4321/mi-portfolio/
npm run build     # generates dist/
npm run preview   # serves dist/ under the same base path
```

## Deployment
`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main`.
In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
