#!/usr/bin/env node
// Comprobaciones del sitio (las mismas normas que el hub):
//   - las mismas páginas en los seis idiomas de domain.mts;
//   - cada página con título y descripción (70–160 caracteres);
//   - el índice de sitemaps incluye el de cada web del dominio.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITEMAPS } from './sitemap-index.mjs'

export const LANGS = ['es', 'en', 'fr', 'de', 'pt', 'zh']

const mdFiles = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.md')).sort() : [])

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/)
  const get = (k) => m?.[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '')
  return { title: get('title'), description: get('description'), date: get('date'), image: get('image') }
}

export function checkSite(root) {
  const errors = []
  const docs = join(root, 'docs')
  const pages = Object.fromEntries(LANGS.map((l) => [l, new Set(mdFiles(join(docs, l)))]))
  const all = new Set(LANGS.flatMap((l) => [...pages[l]]))
  for (const page of [...all].sort()) for (const l of LANGS) if (!pages[l].has(page)) errors.push(`falta docs/${l}/${page}`)
  const extra = readdirSync(docs, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'public' && !LANGS.includes(d.name))
  for (const d of extra) errors.push(`docs/${d.name}/ no es un idioma del dominio`)
  for (const l of LANGS) {
    for (const page of pages[l]) {
      const { title, description } = frontmatter(readFileSync(join(docs, l, page), 'utf8'))
      if (!title) errors.push(`docs/${l}/${page}: falta el título`)
      const n = [...(description ?? '')].length
      if (n < 70 || n > 160) errors.push(`docs/${l}/${page}: la descripción tiene ${n} caracteres (entre 70 y 160)`)
      if (/^posts\/(?!index\.md$)/.test(page)) {
        const fm = frontmatter(readFileSync(join(docs, l, page), 'utf8'))
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.date ?? '')) errors.push(`docs/${l}/${page}: falta la fecha (date: "AAAA-MM-DD")`)
        if (fm.image && !existsSync(join(docs, 'public', fm.image))) errors.push(`docs/${l}/${page}: no existe la imagen ${fm.image}`)
      }
    }
  }
  if (!SITEMAPS.includes('/macos/sitemap.xml')) errors.push('el índice de sitemaps no incluye /macos/sitemap.xml')
  return errors
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = checkSite(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
  if (errors.length) {
    console.error(`check-site: ${errors.length} problema(s):\n` + errors.map((e) => `  - ${e}`).join('\n'))
    process.exit(1)
  }
  console.log(`check-site: OK (${LANGS.join(', ')})`)
}
