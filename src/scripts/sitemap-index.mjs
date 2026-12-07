#!/usr/bin/env node
// Índice de sitemaps del dominio (https://ivanamat.github.io/sitemap.xml), el único que se envía a
// Search Console (propiedad de prefijo de URL https://ivanamat.github.io/). Tras `vitepress build`:
//   1. el sitemap de la portada pasa a /sitemap-home.xml;
//   2. /sitemap.xml lista ese sitemap y el de cada web del dominio (SITEMAPS).
// Una web nueva bajo el dominio se registra añadiendo su sitemap a SITEMAPS.
import { existsSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ORIGIN = 'https://ivanamat.github.io'
export const OWN = '/sitemap-home.xml'
export const SITEMAPS = [OWN, '/macos/sitemap.xml']

export function sitemapIndex(sitemaps = SITEMAPS, lastmod = new Date().toISOString()) {
  // lastmod solo en el sitemap propio, que se genera en esta compilación. Los de otras webs cambian
  // con sus propios despliegues: una fecha inexacta hace que Google deje de fiarse de lastmod.
  const entries = sitemaps
    .map((p) => `<sitemap><loc>${ORIGIN}${p}</loc>${p === OWN ? `<lastmod>${lastmod}</lastmod>` : ''}</sitemap>`)
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</sitemapindex>\n`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../.vitepress/dist')
  const own = join(dist, 'sitemap.xml')
  if (!existsSync(own)) throw new Error('falta .vitepress/dist/sitemap.xml: ¿se ha compilado el sitio?')
  renameSync(own, join(dist, 'sitemap-home.xml'))
  writeFileSync(own, sitemapIndex())
  console.log(`sitemap.xml: índice con ${SITEMAPS.join(', ')}`)
}
