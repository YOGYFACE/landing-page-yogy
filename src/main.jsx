import { ViteReactSSG } from 'vite-react-ssg'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import { articles } from './lib/articles'
import events from './data/events'

// Helper : route React Router "lazy" à partir d'un export default de page.
// L'import() est écrit en clair pour que vite-react-ssg détecte le chunk au build.
const page = (loader) => () => loader().then((m) => ({ Component: m.default }))

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      // Home reste en eager pour le LCP (page la plus visitée).
      { index: true, element: <Home /> },
      { path: 'about', lazy: page(() => import('./pages/About')) },
      { path: 'programme', lazy: page(() => import('./pages/Programme')) },
      { path: 'transformations', lazy: page(() => import('./pages/Transformations')) },
      { path: 'faq', lazy: page(() => import('./pages/FAQ')) },
      { path: 'contact', lazy: page(() => import('./pages/Contact')) },
      { path: 'articles', lazy: page(() => import('./pages/Articles')) },
      {
        path: 'articles/:slug',
        lazy: page(() => import('./pages/ArticleDetail')),
        // Liste des pages d'articles à prérendre au build.
        getStaticPaths: () => articles.map((a) => `articles/${a.slug}`),
      },
      { path: 'liste-attente', lazy: page(() => import('./pages/ListeAttente')) },
      // Pages privées (emails / liste d'attente) : noindex, hors sitemap, hors nav.
      { path: 'merci-liste-attente', lazy: page(() => import('./pages/merci-liste-attente')) },
      { path: 'vente', lazy: page(() => import('./pages/vente')) },
      { path: 'vente-lecture', lazy: page(() => import('./pages/vente-lecture')) },
      { path: 'vente-vip', lazy: page(() => import('./pages/vente-vip')) },
      { path: 'vente-10x', lazy: page(() => import('./pages/vente-10x')) },
      { path: 'vente-6x', lazy: page(() => import('./pages/vente-6x')) },
      { path: 'vente-upsell', lazy: page(() => import('./pages/vente-upsell')) },
      // Launch janvier 2027 : noindex, hors sitemap, hors nav.
      { path: 'vip-janvier', lazy: page(() => import('./pages/vip-janvier')) },
      { path: 'vip-janvier-froides', lazy: page(() => import('./pages/vip-janvier-froides')) },
      { path: 'vip-janvier-1clic', lazy: page(() => import('./pages/vip-janvier-1clic')) },
      { path: 'studio-janvier', lazy: page(() => import('./pages/studio-janvier')) },
      { path: 'studio-janvier-lives', lazy: page(() => import('./pages/studio-janvier-lives')) },
      // Tunnel acquisition (ex-Systeme.io) : noindex, hors sitemap, hors nav.
      { path: 'atelier-gratuit', lazy: page(() => import('./pages/atelier-gratuit')) },
      { path: 'confirmation-inscription', lazy: page(() => import('./pages/confirmation-inscription')) },
      { path: 'video-01', lazy: page(() => import('./pages/funnel-video')) },
      { path: 'video-02', lazy: page(() => import('./pages/funnel-video')) },
      { path: 'video-03', lazy: page(() => import('./pages/funnel-video')) },
      // Ancienne URL : /video-03 ouvre déjà les 3. Le serveur fait le 301.
      { path: 'video-123', lazy: page(() => import('./pages/funnel-videos')) },
      { path: 'cadeau1', lazy: page(() => import('./pages/funnel-cadeau')) },
      { path: 'cadeau2', lazy: page(() => import('./pages/funnel-cadeau')) },
      { path: 'cadeau3', lazy: page(() => import('./pages/funnel-cadeau')) },
      // Ancienne URL : /cadeau3 ouvre déjà les 3. Le serveur fait le 301.
      { path: 'cadeaux-123', lazy: page(() => import('./pages/funnel-cadeau')) },
      { path: 'replay-gratuit', lazy: page(() => import('./pages/replay-gratuit')) },
      { path: 'bonus-live', lazy: page(() => import('./pages/bonus-live')) },
      { path: 'confirmation-achat-bienvenue', lazy: page(() => import('./pages/confirmation-achat-bienvenue')) },
      { path: 'merci-achat', lazy: page(() => import('./pages/merci-achat')) },
      { path: 'installer-app', lazy: page(() => import('./pages/installer-app')) },
      { path: 'mentions-legales', lazy: page(() => import('./pages/MentionsLegales')) },
      { path: 'cgv', lazy: page(() => import('./pages/CGV')) },
      { path: 'confidentialite', lazy: page(() => import('./pages/Confidentialite')) },
      // Fichier dist/404.html — le serveur l’envoie avec le statut 404.
      { path: '404', lazy: page(() => import('./pages/NotFound')) },
      // Événements : accessibles (protégés par mot de passe côté serveur), sans
      // lien visible dans la navigation. Prérendus pour la relecture.
      { path: 'evenements', lazy: page(() => import('./pages/Evenements')) },
      {
        path: 'evenements/:id',
        lazy: page(() => import('./pages/EvenementDetail')),
        getStaticPaths: () => events.map((e) => `evenements/${e.id}`),
      },
      { path: '*', lazy: page(() => import('./pages/NotFound')) },
    ],
  },
]

export const createRoot = ViteReactSSG({ routes })
