import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { checkSite } from '../check-site.mjs'
import { sitemapIndex, SITEMAPS } from '../sitemap-index.mjs'
import { alternates, splitLang } from '../../.vitepress/seo.mts'
import { LANG_CODES, languageRedirectScript } from '../../.vitepress/domain.mts'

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
