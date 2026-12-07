// Metadatos SEO de cada página (mismo estándar que el hub): canonical, hreflang con x-default, Open
// Graph, Twitter y JSON-LD (WebSite y Person en las portadas). Funciones puras, probadas en scripts/test.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { HeadConfig } from 'vitepress'
import { LANGUAGES, ORIGIN, SITES, type LangCode } from './domain.mts'
import { isPostPath } from './posts.mts'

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

/** Textos de las migas y del feed por idioma. */
export const POSTS_TEXT: Record<LangCode, { posts: string; feed: string }> = {
  es: { posts: 'Publicaciones', feed: 'Publicaciones de Iván Amat' },
  en: { posts: 'Posts', feed: 'Posts by Iván Amat' },
  fr: { posts: 'Publications', feed: 'Publications d’Iván Amat' },
  de: { posts: 'Beiträge', feed: 'Beiträge von Iván Amat' },
  pt: { posts: 'Publicações', feed: 'Publicações de Iván Amat' },
  zh: { posts: '文章', feed: 'Iván Amat 的文章' },
}

const isoDate = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? '').slice(0, 10))

export function seoHead(
  page: { relativePath: string; title: string; description: string; noindex?: boolean; frontmatter?: Record<string, any> },
  srcDir: string,
): HeadConfig[] {
  const path = pagePath(page.relativePath)
  const url = `${siteUrl}${path}`
  const [lang, rest] = splitLang(path)
  const fm = page.frontmatter ?? {}
  const article = isPostPath(page.relativePath) && !page.noindex
  const image = fm.image ? `${ORIGIN}${fm.image}` : `${siteUrl}assets/brand/social/og-image.png`
  const head: HeadConfig[] = [
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:type', content: article ? 'article' : 'website' }],
    ['meta', { property: 'og:image', content: image }],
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
  if (lang) {
    head.push(['link', { rel: 'alternate', type: 'application/rss+xml', title: POSTS_TEXT[lang].feed, href: `${siteUrl}${lang}/feed.xml` }])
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
  if (article && lang) {
    const date = isoDate(fm.date)
    head.push(['meta', { property: 'article:published_time', content: date }])
    head.push(['meta', { property: 'article:author', content: siteUrl }])
    head.push(ld({
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: page.title, description: page.description,
      datePublished: date, dateModified: isoDate(fm.updated ?? fm.date), inLanguage: byCode[lang].hreflang,
      image, url, mainEntityOfPage: url, author: person, publisher: person,
    }))
    head.push(ld({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Iván Amat', item: `${siteUrl}${lang}/` },
        { '@type': 'ListItem', position: 2, name: POSTS_TEXT[lang].posts, item: `${siteUrl}${lang}/posts/` },
        { '@type': 'ListItem', position: 3, name: page.title, item: url },
      ],
    }))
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
