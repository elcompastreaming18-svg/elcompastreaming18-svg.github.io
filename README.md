# ivanamat.github.io

Portada de **Iván Amat** en GitHub Pages: https://ivanamat.github.io/. Es la raíz del dominio, y bajo él
viven las demás webs, como las apps para macOS en https://ivanamat.github.io/macos/ (repo
`ivanamat/macos`).

## Normas comunes del dominio

Todas las webs del dominio (esta, `/macos/` y las futuras) comparten:

- **Seis idiomas:** español (`es`), inglés (`en`), francés (`fr`), alemán (`de`), portugués de
  Brasil (`pt`) y chino simplificado (`zh`), con las mismas páginas en cada uno y la raíz
  redirigiendo al idioma guardado o al del navegador (`src/.vitepress/domain.mts`).
- **Estilo:** el del hub (`ivanamat/macos`, `openspec/style-guide.md`), con VitePress y el mismo
  tema. La apariencia (claro, oscuro o automática) y el idioma se recuerdan en todo el dominio.
- **Cabecera común:** «Iván Amat» (esta portada) y «Apps para macOS», en el idioma de la página.
- **Analítica:** Google Tag Manager `GTM-PD2KCFR2` con el Modo de consentimiento v2 y una sola
  decisión de cookies para todo el dominio (`hub-consent`).
- **Search Console:** una propiedad de prefijo de URL, `https://ivanamat.github.io/`, verificada en
  esta portada. Se envía solo el índice `https://ivanamat.github.io/sitemap.xml`, que incluye el
  sitemap de cada web (`src/scripts/sitemap-index.mjs`).
- **SEO:** canonical, `hreflang` con `x-default`, Open Graph, Twitter, JSON-LD y descripciones de 70
  a 160 caracteres (`npm run check`).

Para añadir una web nueva bajo el dominio: usa el mismo tema y `domain.mts`, crea sus páginas en los
seis idiomas y añade su sitemap a `SITEMAPS` en `src/scripts/sitemap-index.mjs`.

## Publicaciones

Cada publicación es `src/docs/<idioma>/posts/<slug>.md`, con el mismo `<slug>` en los seis idiomas y este
frontmatter:

```yaml
title: "Título"
description: "Entre 70 y 160 caracteres"
date: "AAAA-MM-DD"
image: /assets/posts/<slug>/og.png   # 1200 × 630, en src/docs/public/
```

Después del título va `<PostMeta />` (fecha y autor). El listado (`/<idioma>/posts/`), el RSS
(`/<idioma>/feed.xml`), el sitemap y los datos estructurados (`BlogPosting`) se generan solos.
`npm run check` exige la fecha y que la imagen exista.

## Trabajar en local

```sh
cd src
npm ci
npm run docs:dev      # servidor local
npm run check         # idiomas y SEO
npm test
npm run docs:build    # compila en src/.vitepress/dist, con el índice de sitemaps
```

Cada push a `main` se comprueba, se compila y se publica con `.github/workflows/deploy-pages.yml`.
