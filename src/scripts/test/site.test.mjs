import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { checkSite } from '../check-site.mjs'
import { sitemapIndex, SITEMAPS } from '../sitemap-index.mjs'
import { alternates, splitLang } from '../../.vitepress/seo.mts'
import { LANG_CODES, languageRedirectScript } from '../../.vitepress/domain.mts'
import { loadPosts } from '../../.vitepress/posts.mts'
import { feed } from '../feeds.mjs'
import { writeFileSync } from 'node:fs'

const root = resolve(import.meta.dirname, '../..')
const docs = join(root, 'docs')

test('el sitio actual pasa las comprobaciones', () => {
  assert.deepEqual(checkSite(root), [])
})

test('falta una traducción: se indica la ruta', () => {
  const copy = mkdtempSync(join(tmpdir(), 'site-'))
  cpSync(docs, join(copy, 'docs'), { recursive: true })
  rmSync(join(copy, 'docs/zh/privacy.md'))
  assert.deepEqual(checkSite(copy), ['falta docs/zh/privacy.md'])
})

test('índice de sitemaps: portada y /macos/', () => {
  const xml = sitemapIndex(SITEMAPS, '2026-12-07T00:00:00Z')
  assert.match(xml, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.ok(xml.includes('<loc>https://ivanamat.github.io/sitemap-home.xml</loc>'))
  assert.ok(xml.includes('<loc>https://ivanamat.github.io/sitemap-home.xml</loc><lastmod>2026-12-07T00:00:00Z</lastmod>'))
  assert.ok(xml.includes('<sitemap><loc>https://ivanamat.github.io/macos/sitemap.xml</loc></sitemap>'))
})

test('hreflang de una página: seis idiomas y x-default', () => {
  const a = alternates('fr/privacy.md', docs)
  assert.deepEqual(a.map((x) => x.lang), ['es', 'en', 'fr', 'de', 'pt-BR', 'zh-Hans', 'x-default'])
  assert.equal(a.at(-1).url, 'https://ivanamat.github.io/en/privacy')
  assert.equal(alternates('es/index.md', docs).at(-1).url, 'https://ivanamat.github.io/')
  assert.deepEqual(splitLang('pt/privacy'), ['pt', 'privacy'])
})

test('redirección de la raíz: los seis idiomas y el inglés por defecto', () => {
  const s = languageRedirectScript()
  for (const l of LANG_CODES) assert.ok(s.includes(`"${l}"`))
  assert.ok(s.includes("'en'"))
})

test('publicaciones: mismas en los seis idiomas, con fecha', () => {
  const slugs = LANG_CODES.map((l) => loadPosts(docs, l).map((p) => `${p.slug}@${p.date}`).join(','))
  assert.ok(slugs[0].length > 0)
  assert.equal(new Set(slugs).size, 1)
})

test('publicación sin fecha: se indica', () => {
  const copy = mkdtempSync(join(tmpdir(), 'site-'))
  cpSync(docs, join(copy, 'docs'), { recursive: true })
  for (const l of LANG_CODES) {
    const f = join(copy, 'docs', l, 'posts/file-transfer-0-2-0.md')
    writeFileSync(f, readFileSync(f, 'utf8').replace(/^date: .*$/m, ''))
  }
  assert.ok(checkSite(copy).some((e) => e.includes('falta la fecha')))
})

test('RSS: canal del idioma, entrada con enlace, fecha e imagen', () => {
  const xml = feed('de', loadPosts(docs, 'de'))
  assert.match(xml, /<language>de-DE<\/language>/)
  assert.ok(xml.includes('<atom:link href="https://ivanamat.github.io/de/feed.xml" rel="self"'))
  assert.ok(xml.includes('<link>https://ivanamat.github.io/de/posts/file-transfer-0-2-0</link>'))
  assert.match(xml, /<pubDate>Mon, 07 Dec 2026 09:00:00 GMT<\/pubDate>/)
  assert.match(xml, /<enclosure url="https:\/\/ivanamat\.github\.io\/assets\/posts\/file-transfer-0-2-0\/og\.png" type="image\/png" length="[1-9]\d*"\/>/)
})
