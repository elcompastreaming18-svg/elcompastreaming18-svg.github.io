// Metadatos SEO de cada página (mismo estándar que el hub): canonical, hreflang con x-default, Open
// Graph, Twitter y JSON-LD (WebSite y Person en las portadas). Funciones puras, probadas en scripts/test.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { HeadConfig } from 'vitepress'
import { LANGUAGES, ORIGIN, SITES, type LangCode } from './domain.mts'

export const siteUrl = `${ORIGIN}/`
export const person = {
  '@type': 'Person',
  name: 'Iván Amat',
  url: siteUrl,
  sameAs: ['https://github.com/ivanamat'],
}
const byCode = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]))

/** «es/privacy.md» → «es/privacy»; «es/index.md» → «es/»; «index.md» → «». */
export const pagePath = (rel: string) => rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')

export function splitLang(path: string): [LangCode | null, string] {
  const m = path.match(/^([a-z]{2})(?:\/|$)(.*)$/)
  return m && byCode[m[1]] ? [m[1] as LangCode, m[2]] : [null, path]
}

/** Versiones de la página en cada idioma (las que existen) y x-default (la raíz en las portadas). */
export function alternates(rel: string, srcDir: string) {
  const path = pagePath(rel)
  const [lang, rest] = splitLang(path)
  if (lang === null && path !== '') return []
  const file = lang === null ? 'index.md' : rel.slice(lang.length + 1)
  const out = LANGUAGES.filter((l) => existsSync(join(srcDir, l.code, file))).map((l) => ({
    lang: l.hreflang,
    url: `${siteUrl}${pagePath(`${l.code}/${file}`)}`,
  }))
  if (out.length) out.push({ lang: 'x-default', url: rest === '' ? siteUrl : out.find((a) => a.lang === 'en')?.url ?? out[0].url })
  return out
}

const ld = (data: object): HeadConfig => ['script', { type: 'application/ld+json' }, JSON.stringify(data)]

export function seoHead(page: { relativePath: string; title: string; description: string; noindex?: boolean }, srcDir: string): HeadConfig[] {
  const path = pagePath(page.relativePath)
  const url = `${siteUrl}${path}`
  const [lang, rest] = splitLang(path)
  const image = `${siteUrl}assets/brand/social/og-image.png`
  const head: HeadConfig[] = [
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:title', content: page.title }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { name: 'twitter:title', content: page.title }],
    ['meta', { name: 'twitter:image', content: image }],
  ]
  if (page.description) {
    head.push(['meta', { property: 'og:description', content: page.description }])
    head.push(['meta', { name: 'twitter:description', content: page.description }])
  }
  for (const a of alternates(page.relativePath, srcDir)) head.push(['link', { rel: 'alternate', hreflang: a.lang, href: a.url }])
  if (lang) {
    head.push(['meta', { property: 'og:locale', content: byCode[lang].og }])
    for (const l of LANGUAGES.filter((x) => x.code !== lang)) head.push(['meta', { property: 'og:locale:alternate', content: l.og }])
  }
  if (page.noindex) {
    head.push(['meta', { name: 'robots', content: 'noindex' }])
    return head
  }
  if (lang && rest === '') {
    head.push(ld({
      '@context': 'https://schema.org', '@type': 'WebSite', name: 'Iván Amat', url: `${siteUrl}${lang}/`,
      inLanguage: byCode[lang].hreflang, description: page.description, publisher: person, author: person,
      hasPart: { '@type': 'WebSite', name: 'macOS apps · Iván Amat', url: `${ORIGIN}${SITES.macos}${lang}/` },
    }))
    head.push(ld({ '@context': 'https://schema.org', ...person }))
  }
  return head
}

/** Entradas del sitemap de la portada: sin 404 y con sus alternativas de idioma. */
export function sitemapItems<T extends { url: string; links?: unknown }>(items: T[], srcDir: string): T[] {
  return items
    .filter((it) => !/(^|\/)404(\.html)?$/.test(it.url))
    .map((it) => {
      const rel = it.url === '' ? 'index.md' : it.url.endsWith('/') ? `${it.url}index.md` : `${it.url}.md`
      const links = alternates(rel, srcDir)
      return links.length ? { ...it, links } : it
    })
}
