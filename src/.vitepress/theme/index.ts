import DefaultTheme from 'vitepress/theme-without-fonts'
import { inBrowser, useData, type Theme } from 'vitepress'
import { h, watchEffect } from 'vue'
import ConsentBanner from './components/ConsentBanner.vue'
import PostList from './components/PostList.vue'
import PostMeta from './components/PostMeta.vue'
import { languageCodes } from './strings'
import './custom.css'

declare global { interface Window { dataLayer?: unknown[] } }

/** Vista de página para Tag Manager en cada navegación (mismo evento que el hub). */
function pushPageView() {
  const language = location.pathname.match(/^\/([a-z]{2})(\/|$)/)?.[1] ?? 'x-default'
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: 'hub_page_view', page_location: location.href, page_path: location.pathname, page_title: document.title, language, site: 'home' })
}

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-bottom': () => h(ConsentBanner) }),
  setup() {
    // Recuerda el idioma en todo el dominio (la raíz de cada web redirige a él).
    const { localeIndex } = useData()
    watchEffect(() => {
      if (inBrowser && languageCodes.includes(localeIndex.value)) {
        try { localStorage.setItem('hub-lang', localeIndex.value) } catch {}
      }
    })
  },
  enhanceApp({ app, router }) {
    app.component('PostList', PostList)
    app.component('PostMeta', PostMeta)
    if (inBrowser) {
      const previous = router.onAfterRouteChange
      router.onAfterRouteChange = async (to) => {
        await previous?.(to)
        requestAnimationFrame(() => setTimeout(pushPageView, 0))
      }
    }
  },
} satisfies Theme
