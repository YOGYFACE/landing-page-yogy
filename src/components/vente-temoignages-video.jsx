import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import FunnelPlayer from './funnel-player'

const CF = 'https://d1yei2z3i6k35z.cloudfront.net/6457367'

/** Témoignages vidéo extraits de la VSL Systeme.io (MP4 CloudFront). */
const CLIPS = [
  { name: 'Mélanie', age: '37 ans', src: `${CF}/681a905f79f65_melanie.mp4`, poster: `${CF}/68b4378e5dc46_melanie.png` },
  { name: 'Marie', age: '37 ans', src: `${CF}/681a8b75d0125_MARIE.mp4`, poster: '/temoignages/marie.jpg' },
  { name: 'Sandrine', age: '37 ans', src: `${CF}/679bd218d3168_sandrinetemoignage1.mp4`, poster: '/temoignages/sandrine.jpg' },
  { name: 'Audrey', age: '40 ans', src: `${CF}/681cc576de078_temoignageaudrey.mp4`, poster: `${CF}/68b440334c423_audrey.png` },
  { name: 'Julie', age: '38 ans', src: `${CF}/681ceb8ca7c04_juliatemoignage.mp4`, poster: '/temoignages/julie-38.jpg' },
  { name: 'Céline', age: '54 ans', src: `${CF}/6737c1badca94_Temoignageceline54ans.mp4`, poster: `${CF}/68b43e920611b_celine.png` },
  { name: 'Marion', age: '32 ans', src: `${CF}/681cda93c3a4e_TEMOIGNAGEMARION.mp4`, poster: '/temoignages/marion.jpg' },
  { name: 'Charlène', age: '32 ans', src: `${CF}/681d20a1e11d7_CHarlenetemoignage.mp4`, poster: `${CF}/68b43493083f0_charlene.png` },
  { name: 'Fanny', age: '36 ans', src: `${CF}/681d14f73db17_fannytemoignage.mp4`, poster: '/temoignages/fanny.jpg' },
  { name: 'Agathe', age: '27 ans', src: `${CF}/681ce07f08a62_TEMOIGNAGEAGATHE.mp4`, poster: '/temoignages/agathe.jpg' },
  { name: 'Julia', age: '32 ans', src: `${CF}/681ce4c274001_temoignageJULIA.mp4`, poster: '/temoignages/julia.jpg' },
  { name: 'Julie', age: '28 ans', src: `${CF}/68625c3030f6a_JULIE.mp4`, poster: '/temoignages/julie-28.jpg' },
  { name: 'Céline', age: '32 ans', src: `${CF}/681cd21de08a1_temoignageceline.mp4`, poster: `${CF}/68b440a30704a_celinee.png` },
  { name: 'Carine', src: `${CF}/6820f863c7a90_TEMOIGNAGECARINEETCELINE-copie.mp4`, poster: '/temoignages/carine.jpg' },
]

export default function VenteTemoignagesVideo() {
  const { hash } = useLocation()

  // Re-scroll after images above (résultats) poussent le layout.
  useEffect(() => {
    if (hash !== '#temoignages') return
    const el = document.getElementById('temoignages')
    if (!el) return
    const go = () => el.scrollIntoView({ behavior: 'auto', block: 'start' })
    go()
    const t1 = setTimeout(go, 200)
    const t2 = setTimeout(go, 800)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [hash])

  return (
    <section className="py-14 md:py-20 bg-creme">
      <div
        id="temoignages"
        className="scroll-mt-28 px-[5%] max-w-[1100px] mx-auto text-center mb-8"
      >
        <p className="section-badge justify-center">Elles en parlent</p>
        <h2 className="font-display text-[clamp(1.6rem,4vw,2.6rem)] font-black tracking-tighter text-noir">
          LES CLIENTES
          <br />
          <span className="font-serif italic text-corail font-semibold">
            en parlent
          </span>
        </h2>
      </div>
      <div
        className="flex gap-3 md:gap-4 overflow-x-auto px-[8%] md:px-[5%] snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Témoignages vidéo"
      >
        {CLIPS.map((c) => (
          <article
            key={c.src}
            className="snap-center shrink-0 w-[78%] sm:w-[44%] md:w-[30%] rounded-2xl overflow-hidden bg-white border border-noir/5"
          >
            <FunnelPlayer
              src={c.src}
              poster={c.poster}
              title={`Témoignage ${c.name}`}
              className="aspect-video"
              showPlay
            />
            <p className="p-3 text-left font-display font-black text-[14px] text-noir tracking-tight">
              {c.name}
              {c.age ? (
                <span className="font-sans font-normal text-gris text-[12px] ml-1.5">
                  {c.age}
                </span>
              ) : null}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
