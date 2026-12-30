import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useCallback, Suspense } from 'react'
import { Head } from 'vite-react-ssg'
import Navbar from './Navbar'
import LaunchBanner, { shouldShowLaunchBanner } from './launch-banner'
import Footer from './Footer'
import CookieConsent from './CookieConsent'
import { initAnalytics, capturePageview } from '../lib/analytics'
import { pingVenteHit } from '../lib/vente-hit'
import { captureMetaPageview, loadMetaPixel } from '../lib/meta-pixel'
import { SHOW_TRUSTPILOT } from '../lib/trustpilot'
import { isFunnelChrome } from '../lib/funnel'
import { WAITLIST_OPEN, isWaitlistPath } from '../lib/waitlist'
import { SITE } from '../lib/site'

/* JSON-LD structured data for Google rich results */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HealthAndBeautyBusiness',
  '@id': `${SITE}/#business`,
  name: 'YoGyFace',
  description: 'Méthode RESET™ de yoga du visage par Laury. Programmes personnalisés pour tonifier, lifter et rajeunir le visage naturellement.',
  url: SITE,
  logo: `${SITE}/favicon.png`,
  image: `${SITE}/og-image.jpg?v=20260830`,
  founder: { '@id': `${SITE}/#laury` },
  email: 'contact@yogyface.fr',
  sameAs: [
    'https://www.instagram.com/yogyface/',
    'https://www.youtube.com/@LauryYoGyFace',
    ...(SHOW_TRUSTPILOT ? ['https://fr.trustpilot.com/review/yogyface.fr'] : []),
    'https://fr.pinterest.com/yogyface/',
  ],
}

/* WebSite schema : consolide l'entité de marque (aide les sitelinks de marque). */
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'YoGyFace',
  alternateName: 'YoGyFace — Yoga du visage & anti-âge naturel',
  url: SITE,
  inLanguage: 'fr-FR',
  publisher: { '@id': `${SITE}/#business` },
}

/* Standalone Person schema for Laury (E-E-A-T) */
const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE}/#laury`,
  name: 'Laury Anater',
  jobTitle: 'Fondatrice & experte en yoga du visage',
  description: "Fondatrice de YoGyFace et créatrice de la méthode RESET™. Plus de 10 ans d'expérience dans les plus grands laboratoires cosmétiques (Chanel, L'Oréal, Weleda), formée auprès de Sylvie LeFranc, Ena Narumi et Fumiko Takatsu.",
  url: `${SITE}/about`,
  worksFor: { '@id': `${SITE}/#business` },
  sameAs: [
    'https://www.instagram.com/yogyface/',
    'https://www.youtube.com/@LauryYoGyFace',
  ],
}

export default function Layout() {
  const { pathname, search } = useLocation()
  // Upsell + confirmation + vidéos bonus : chrome dédié (pas de Navbar logo).
  const bare =
    pathname === '/vente-upsell' ||
    pathname === '/confirmation-inscription' ||
    pathname === '/video-01' ||
    pathname === '/video-02' ||
    pathname === '/video-03' ||
    pathname.startsWith('/quizz-de-noel') ||
    pathname.startsWith('/studio-janvier')
  // Offre + liste fermée + légal depuis le tunnel : logo seul, pas de nav/footer.
  const funnel =
    pathname === '/vente' ||
    pathname === '/vente-lecture' ||
    pathname === '/vente-vip' ||
    pathname === '/vente-6x' ||
    pathname === '/vente-2x' ||
    pathname === '/vente-10x' ||
    isFunnelChrome(pathname, search) ||
    (isWaitlistPath(pathname) && !WAITLIST_OPEN)

  /* Analytics : (ré)active PostHog si le consentement a déjà été donné. */
  useEffect(() => {
    initAnalytics()
  }, [])

  // Ads : pas de bandeau sur l'atelier, mais le pixel Lead doit quand même charger.
  useEffect(() => {
    if (pathname === '/atelier-gratuit') loadMetaPixel()
  }, [pathname])

  // Identité first-party (cookie hid) — pas un pixel pub.
  useEffect(() => {
    pingVenteHit(pathname)
  }, [pathname])

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) {
      window.scrollTo(0, 0)
      return
    }
    // Les pages lazy montent après ce passage : on retente le scroll vers l'ancre.
    let tries = 0
    const jump = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView()
        return true
      }
      return false
    }
    if (jump()) return
    const interval = setInterval(() => {
      if (jump() || ++tries > 20) clearInterval(interval)
    }, 50)
    return () => clearInterval(interval)
  }, [pathname])

  /* Pageview à chaque navigation (sans effet si non consenti). */
  useEffect(() => {
    capturePageview()
    captureMetaPageview()
  }, [pathname])

  /* Widgets Trustpilot : no-op tant que SHOW_TRUSTPILOT est false. */
  useEffect(() => {
    if (!SHOW_TRUSTPILOT) return
    if (!document.querySelector('script[src*="tp.widget.bootstrap"]')) {
      const s = document.createElement('script')
      s.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js'
      s.async = true
      document.head.appendChild(s)
    }
    const load = () => {
      if (!window.Trustpilot) return false
      document
        .querySelectorAll('.trustpilot-widget')
        .forEach(el => window.Trustpilot.loadFromElement(el, true))
      return true
    }
    if (load()) return
    const interval = setInterval(() => { if (load()) clearInterval(interval) }, 300)
    const timeout = setTimeout(() => clearInterval(interval), 6000)
    return () => { clearInterval(interval); clearTimeout(timeout) }
  }, [pathname])

  /* Enhanced scroll observer — supports data-anim variants and staggered delays.
     Crée un observer unique et n'observe que les éléments pas encore visibles. */
  const createObserver = useCallback(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay || 0
            setTimeout(() => entry.target.classList.add('visible'), Number(delay))
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    )
    return observer
  }, [])

  useEffect(() => {
    const observer = createObserver()
    const observeNew = () =>
      document
        .querySelectorAll('.animate-on-scroll:not(.visible), .line-draw:not(.visible)')
        .forEach(el => observer.observe(el))

    /* Les pages chargées en lazy (code-splitting) montent APRÈS ce 1er passage :
       on re-scanne le DOM par petites passes pour observer les éléments dès
       qu'ils apparaissent, ce qui garantit l'animation progressive partout. */
    observeNew()
    let tries = 0
    const interval = setInterval(() => {
      observeNew()
      if (++tries > 30) clearInterval(interval)
    }, 100)

    return () => { observer.disconnect(); clearInterval(interval) }
  }, [pathname, createObserver])

  /* Parallax on floating decorative elements */
  useEffect(() => {
    const parallaxEls = document.querySelectorAll('[data-parallax]')
    if (!parallaxEls.length) return

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const scrollY = window.scrollY
        parallaxEls.forEach(el => {
          const speed = parseFloat(el.dataset.parallax) || 0.1
          el.style.transform = `translateY(${scrollY * speed}px)`
        })
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  return (
    <div className="grain font-sans text-noir antialiased overflow-x-hidden">
      <Head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(personJsonLd)}</script>
      </Head>
      {!bare && shouldShowLaunchBanner(pathname, search) && <LaunchBanner />}
      {!bare && (
        <Navbar
          logoOnly={funnel}
          offsetTop={shouldShowLaunchBanner(pathname, search)}
        />
      )}
      <main
        className={
          !bare && shouldShowLaunchBanner(pathname, search) ? 'pt-8' : ''
        }
      >
        {/* Suspense : fallback pendant le chargement des chunks de page (code-splitting) */}
        <Suspense fallback={<div className="min-h-screen" />}>
          <Outlet />
        </Suspense>
      </main>
      {!bare && !funnel && <Footer />}
      {/* Checkout + opt-in atelier : pas de bandeau (le formulaire d'inscription suffit). */}
      {!bare &&
        pathname !== '/vente' &&
        pathname !== '/vente-lecture' &&
        pathname !== '/vente-vip' &&
        pathname !== '/vente-10x' &&
        pathname !== '/vente-6x' &&
        pathname !== '/vente-2x' &&
        pathname !== '/atelier-gratuit' &&
        pathname !== '/confirmation-inscription' && (
        <CookieConsent />
      )}
    </div>
  )
}
