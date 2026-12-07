// Textos de los componentes del tema (los del aviso de cookies son los mismos que en el hub).
import { useData } from 'vitepress'
import { computed } from 'vue'

const strings = {
  es: {
    postPublished: 'Publicado el',
    postBy: 'Por',
    postRead: 'Leer',
    postRss: 'Suscríbete por RSS',
    postEmpty: 'Aún no hay publicaciones.',
    consentTitle: 'Cookies de analítica',
    consentText: 'Usamos Google Analytics para saber qué páginas se visitan y mejorar el sitio. Solo se activa si lo aceptas, y puedes cambiar de idea cuando quieras desde el pie de página.',
    consentMore: 'Más información',
    consentAccept: 'Aceptar',
    consentReject: 'Rechazar',
  },
  en: {
    postPublished: 'Published on',
    postBy: 'By',
    postRead: 'Read',
    postRss: 'Subscribe via RSS',
    postEmpty: 'No posts yet.',
    consentTitle: 'Analytics cookies',
    consentText: 'We use Google Analytics to learn which pages are visited and improve the site. It is only enabled if you accept, and you can change your mind at any time from the footer.',
    consentMore: 'Learn more',
    consentAccept: 'Accept',
    consentReject: 'Reject',
  },
  fr: {
    postPublished: 'Publié le',
    postBy: 'Par',
    postRead: 'Lire',
    postRss: 'S’abonner par RSS',
    postEmpty: 'Aucune publication pour l’instant.',
    consentTitle: 'Cookies de mesure d’audience',
    consentText: 'Nous utilisons Google Analytics pour savoir quelles pages sont consultées et améliorer le site. Il n’est activé que si vous l’acceptez, et vous pouvez changer d’avis à tout moment depuis le pied de page.',
    consentMore: 'En savoir plus',
    consentAccept: 'Accepter',
    consentReject: 'Refuser',
  },
  de: {
    postPublished: 'Veröffentlicht am',
    postBy: 'Von',
    postRead: 'Lesen',
    postRss: 'Per RSS abonnieren',
    postEmpty: 'Noch keine Beiträge.',
    consentTitle: 'Analyse-Cookies',
    consentText: 'Wir verwenden Google Analytics, um zu erfahren, welche Seiten besucht werden, und die Website zu verbessern. Es wird nur aktiviert, wenn du zustimmst, und du kannst deine Entscheidung jederzeit in der Fußzeile ändern.',
    consentMore: 'Mehr erfahren',
    consentAccept: 'Akzeptieren',
    consentReject: 'Ablehnen',
  },
  pt: {
    postPublished: 'Publicado em',
    postBy: 'Por',
    postRead: 'Ler',
    postRss: 'Assine por RSS',
    postEmpty: 'Ainda não há publicações.',
    consentTitle: 'Cookies de análise',
    consentText: 'Usamos o Google Analytics para saber quais páginas são visitadas e melhorar o site. Ele só é ativado se você aceitar, e você pode mudar de ideia quando quiser pelo rodapé.',
    consentMore: 'Saiba mais',
    consentAccept: 'Aceitar',
    consentReject: 'Recusar',
  },
  zh: {
    postPublished: '发布于',
    postBy: '作者',
    postRead: '阅读',
    postRss: '通过 RSS 订阅',
    postEmpty: '暂无文章。',
    consentTitle: '分析 Cookie',
    consentText: '我们使用 Google Analytics 了解哪些页面被访问，以改进本网站。只有在你同意后才会启用，你也可以随时在页脚更改决定。',
    consentMore: '了解更多',
    consentAccept: '接受',
    consentReject: '拒绝',
  },
}

export type Lang = keyof typeof strings
export const languageCodes: string[] = Object.keys(strings)

export function useStrings() {
  const { localeIndex } = useData()
  const code = computed<Lang>(() => (localeIndex.value in strings ? localeIndex.value : 'en') as Lang)
  return { code, t: computed(() => strings[code.value]) }
}
