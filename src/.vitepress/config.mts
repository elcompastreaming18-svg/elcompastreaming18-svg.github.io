import { resolve } from 'node:path'
import { defineConfig } from 'vitepress'
import { analyticsHeadScript } from './analytics.mts'
import { buildLocales, searchLocales, ui } from './locales.mts'
import { seoHead, siteUrl, sitemapItems } from './seo.mts'

export default defineConfig({
  base: '/',
  srcDir: 'docs',
  cleanUrls: true,
  lastUpdated: true,
  // La raíz (docs/index.md) solo redirige al idioma; los textos de cada idioma están en locales.mts.
  lang: 'en-US',
  title: ui.en.title,
  description: ui.en.description,
  locales: buildLocales(),
  head: [
    // Primero: consentimiento denegado por defecto y Tag Manager (analytics.mts), igual que en /macos/.
    ['script', {}, analyticsHeadScript()],
    // Search Console: propiedad de prefijo de URL https://ivanamat.github.io/ (todo el dominio) y la
    // anterior de https://ivanamat.github.io/macos/.
    ['meta', { name: 'google-site-verification', content: 'XfhyrERRKWmkM99EHekiFgHanpkBZk6OlSqrRh0PZVk' }],
    ['meta', { name: 'google-site-verification', content: 'SQhih8L5sY3FvMBVHW6-svnjlMQzN71O0R48t2C7kVw' }],
    ['link', { rel: 'icon', sizes: '48x48', href: '/assets/brand/favicon/favicon.ico' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/assets/brand/favicon/favicon-32.png' }],
    ['link', { rel: 'apple-touch-icon', href: '/assets/brand/favicon/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#C63F55' }],
    ['meta', { name: 'author', content: 'Iván Amat' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Iván Amat' }],
    ['meta', { property: 'og:image', content: `${siteUrl}assets/brand/social/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],
  transformPageData(pageData, { siteConfig }) {
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ...seoHead({ relativePath: pageData.relativePath, title: pageData.title, description: pageData.description, noindex: pageData.isNotFound }, siteConfig.srcDir),
    )
  },
  transformHead({ pageData }) {
    // La página 404 no se indexa.
    if (pageData.isNotFound || pageData.relativePath === '404.md') return [['meta', { name: 'robots', content: 'noindex' }]]
  },
  themeConfig: {
    logo: { src: '/assets/brand/png/logo-tile-64.png', alt: 'AMAT' },
    siteTitle: 'Iván Amat',
    socialLinks: [{ icon: 'github', link: 'https://github.com/ivanamat' }],
    search: { provider: 'local', options: { locales: searchLocales } },
  },
  sitemap: {
    hostname: siteUrl,
    transformItems: (items) => sitemapItems(items, resolve(import.meta.dirname, '../docs')),
  },
})
