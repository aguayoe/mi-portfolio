<div align="center">

# ¡Hey! Soy Elena Aguayo 👩🏻‍💻

Personal portfolio (static site) built with **HTML · CSS · JavaScript**, published with **GitHub Pages**.  
Portfolio personal (sitio estático) hecho con **HTML · CSS · JavaScript** y publicado con **GitHub Pages**.

<p>
  <a href="https://aguayoe.github.io/mi-portfolio/" target="_blank">
    <img alt="Demo" src="https://img.shields.io/badge/🌐%20Demo-GitHub%20Pages-22d3ee?style=for-the-badge" />
  </a>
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

## About this repository (EN)
This repository contains my personal portfolio website: projects, publications, professional experience, education, and contact.
It’s intentionally kept **framework-free** to be fast, simple, and easy to maintain.

### Live demo
- `https://aguayoe.github.io/mi-portfolio/`

### What you’ll find on the website
- About me + skills 
- Projects (CCHS-CSIC, RAG for archaeology, FAIRification for germplasm databases)
- Publications 
- Professional experience
- Education (degrees) + courses/certifications
- Conferences & workshops
- Contact (form with `mailto:` fallback)

---

## Sobre este repositorio (ES)
Este repositorio contiene mi web de portfolio: proyectos, publicaciones, trayectoria profesional, formación y contacto.
Está hecho como sitio **estático y sin frameworks** para mantenerlo rápido, simple y fácil de actualizar.

### Demo
- `https://aguayoe.github.io/mi-portfolio/`

### Qué encontrarás en la web
- Sobre mí + competencias
- Proyectos (CCHS-CSIC, RAG para arqueología, FAIRificación de bases de germoplasma)
- Publicaciones 
- Trayectoria profesional
- Formación (estudios) + cursos/certificaciones
- Congresos y workshops
- Contacto (formulario con fallback `mailto:`)

---

## Skills / Competencias (tags)
**Data / Knowledge / Research**
- `FAIR data`, `Interoperability`, `Ontologies`, `Semantic modeling`, `ETL`, `Open science`

**Programming**
- `Python`, `R`, `SQL`, `Bash`

---

## Run locally / Desarrollo local

Sitio construido con **Astro** (sitio estático, dos idiomas: ES en `/` y EN en `/en/`).
Built with **Astro** (static site, two locales: ES at `/` and EN at `/en/`).

```bash
npm install
npm run dev       # http://localhost:4321/mi-portfolio/
npm run build     # genera dist/
npm run preview   # sirve dist/ en la misma ruta base
```

### Estructura / Structure
- `src/pages/index.astro` (ES) y `src/pages/en/index.astro` (EN)
- `src/components/` secciones de la página; `src/layouts/Layout.astro` cabecera `<head>`, metadatos y JSON-LD
- `src/i18n/es.ts` y `src/i18n/en.ts` todo el contenido bilingüe
- `src/styles/global.css` tokens de diseño y estilos
- `src/assets/` fuentes autoalojadas (Inter y JetBrains Mono, OFL) e imágenes
- `public/` avatar.webp (URL estable para Open Graph y JSON-LD)

### Despliegue / Deployment
GitHub Actions (`.github/workflows/deploy.yml`) construye y publica `dist/` en GitHub Pages.
En **Settings → Pages → Source**, elige **GitHub Actions** (sustituye al despliegue desde rama).
URL final: `https://aguayoe.github.io/mi-portfolio/` (no cambia).
