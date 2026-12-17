import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import {
  enrollWaitlist,
  WAITLIST_OPEN,
  waitlistEmailFromSearch,
  waitlistPrenomFromSearch,
} from "../lib/waitlist";
import { PHONE_COUNTRIES, toE164 } from "../lib/phone-countries";
import PhoneField from "../components/phone-field";
import SEO from "../components/SEO";
import ListeAttenteFermee from "../components/liste-attente-fermee";

const reassurances = [
  "50 places de membres fondatrices",
  "Ouverture privée le 10 septembre",
  "La nouvelle plateforme",
  "Aucun engagement — tu décides plus tard",
  "1200+ femmes m'ont déjà fait confiance",
];

const whyWaitlist = [
  {
    icon: "sparkles",
    title: "50 membres fondatrices",
    desc: "Les inscrites ouvrent le 10 septembre, avant tout le monde. 50 places seulement — pas le tarif ni les conditions du grand public.",
  },
  {
    icon: "leaf",
    title: "La nouvelle plateforme",
    desc: "Ton espace YoGyFace avec le nouveau diagnostic, les nouveaux exercices, un programme jour après jour sur 2-3 mois.",
  },
  {
    icon: "flower",
    title: "Des bonus exclusifs",
    desc: "La liste d'attente débloque des bonus que le lancement public n'aura pas. Le détail t'est envoyé après ton inscription.",
  },
  {
    icon: "pen",
    title: "Toujours fait main",
    desc: "Derrière la nouvelle plateforme, chaque programme reste personnalisé par moi. La V2 change les outils — pas l'exigence.",
  },
];

export default function ListeAttente() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Lien email : ?email= → merci (inscription). 1er paint = formulaire SSG.
  const emailFromLink = waitlistEmailFromSearch(searchParams);
  const prenomFromLink = waitlistPrenomFromSearch(searchParams);
  const [form, setForm] = useState({ prenom: "", email: "", phone: "", iso: "FR" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!WAITLIST_OPEN) return
    if (!emailFromLink) return;
    const q = new URLSearchParams({ email: emailFromLink });
    if (prenomFromLink) q.set("prenom", prenomFromLink);
    navigate(`/merci-liste-attente?${q}`, { replace: true });
  }, [emailFromLink, prenomFromLink, navigate]);

  if (!WAITLIST_OPEN) return <ListeAttenteFermee />

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prenom || !form.email) return;
    // Tél optionnel : vide = OK ; saisi = doit être un E.164 valide.
    const dial = PHONE_COUNTRIES.find((c) => c.iso === form.iso)?.dial || "33";
    const phone = toE164(dial, form.phone);
    if (String(form.phone || "").replace(/\D/g, "") && !phone) {
      fetch("/api/ops/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "phone", source: "liste" }),
        keepalive: true,
      }).catch(() => {});
      setError("Indique un numéro de téléphone valide, ou laisse le champ vide.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await enrollWaitlist({
        email: form.email,
        prenom: form.prenom,
        phone: phone || undefined, // E.164 — champ Phone Airtable
      });
      navigate("/merci-liste-attente");
    } catch (err) {
      console.error("Airtable error:", err);
      setError(
        "Une erreur est survenue. Réessaie ou contacte-nous à contact@yogyface.fr",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Liste d'attente — 50 membres fondatrices"
        description="Réserve ta place parmi les 50 membres fondatrices. Ouverture privée le 10 septembre : routine personnalisée et plateforme en avant-première."
        path="/liste-attente"
      />
      {/* Hero */}
      <section className="relative md:min-h-screen flex items-center pt-28 md:pt-24 pb-12 md:pb-16 px-[5%] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-rose/25 via-white to-creme pointer-events-none" />
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-corail/6 blur-3xl pointer-events-none animate-pulse-soft" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-bleu/15 rounded-full blur-3xl pointer-events-none animate-float-slow hidden md:block" />

        <div className="max-w-[700px] mx-auto w-full relative z-10 text-center">
          <div
            className="animate-on-scroll inline-flex items-center gap-2 px-4 py-2 rounded-full bg-noir text-white text-xs font-semibold uppercase tracking-widest mb-6 md:mb-8"
            data-anim="scale"
            data-delay="100"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-corail animate-pulse" />
            50 places — 10 septembre
          </div>

          <div className="animate-on-scroll" data-anim="scale" data-delay="200">
            <h1 className="font-display text-[clamp(2rem,8vw,5.5rem)] font-black leading-[0.9] tracking-tighter text-noir mb-2">
              RÉSERVE TA PLACE
            </h1>
            <p className="font-serif italic text-[clamp(1.5rem,6vw,4rem)] text-corail font-semibold mb-4">
              de membre fondatrice
            </p>
          </div>

          <p
            className="animate-on-scroll text-gris text-[15px] md:text-[17px] leading-relaxed mb-3 md:mb-4 max-w-xl mx-auto"
            data-delay="400"
          >
            50 places seulement. Le 10 septembre, tu ouvres avant tout le monde
            pour ta{" "}
            <strong className="text-noir">routine personnalisée</strong> et
            l'application YoGyFace en avant-première.
          </p>
          <p
            className="animate-on-scroll text-gris/60 text-[13px] md:text-[15px] mb-8 md:mb-10 max-w-xl mx-auto"
            data-delay="500"
          >
            Aucun paiement maintenant. Aucun engagement.
          </p>

          {/* Form */}
          <div className="animate-on-scroll" data-anim="scale" data-delay="600">
            <form
              className="glass rounded-2xl p-5 md:p-8 shadow-xl border border-white/60"
              onSubmit={handleSubmit}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mb-3 md:mb-4">
                <div className="text-left">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gris mb-1.5">
                    Ton prénom
                  </label>
                  <input
                    type="text"
                    value={form.prenom}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, prenom: e.target.value }))
                    }
                    className="w-full px-4 py-3 md:py-3.5 rounded-xl border border-noir/8 text-sm focus:outline-none focus:border-corail focus:ring-2 focus:ring-corail/10 transition-all duration-300 bg-white/80"
                    placeholder="Ton prénom"
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gris mb-1.5">
                    Ton email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, email: e.target.value }))
                    }
                    className="w-full px-4 py-3 md:py-3.5 rounded-xl border border-noir/8 text-sm focus:outline-none focus:border-corail focus:ring-2 focus:ring-corail/10 transition-all duration-300 bg-white/80"
                    placeholder="ton@email.com"
                  />
                </div>
              </div>
              <div className="mb-4">
                <PhoneField
                  iso={form.iso}
                  phone={form.phone}
                  onIsoChange={(iso) => setForm((v) => ({ ...v, iso }))}
                  onPhoneChange={(phone) => setForm((v) => ({ ...v, phone }))}
                  hint="Pour te prévenir dès que ça ouvre, par SMS, pas de spam."
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-corail w-full text-sm md:text-base py-3.5 md:py-4 disabled:opacity-60 disabled:cursor-wait"
              >
                {loading
                  ? "Inscription en cours…"
                  : "Réserver ma place"}
              </button>
              {error && (
                <p className="text-red-500 text-xs text-center mt-2">{error}</p>
              )}
              <div className="flex items-center justify-center gap-2 mt-4 text-gris/50 text-xs">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span>Aucun paiement requis. Aucun engagement.</span>
              </div>
              <p className="text-center text-gris/30 text-xs mt-2 font-serif italic">
                1200+ femmes m'ont déjà fait confiance
              </p>
            </form>
          </div>

          {/* Reassurances */}
          <div
            className="animate-on-scroll mt-6 md:mt-8 flex flex-wrap justify-center gap-x-3 md:gap-x-4 gap-y-2"
            data-delay="800"
          >
            {reassurances.map((r, i) => (
              <span
                key={i}
                className="text-[11px] md:text-xs text-gris/50 flex items-center gap-1.5"
              >
                <span className="text-corail/60">✓</span> {r}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pourquoi une liste d'attente */}
      <section className="py-16 md:py-28 px-[5%] bg-creme relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose/20 rounded-full blur-3xl pointer-events-none animate-float hidden md:block" />

        <div className="max-w-[1400px] mx-auto">
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
            {/* Left: text + cards */}
            <div className="pb-4 md:pb-0">
              <div className="animate-on-scroll" data-anim="fade">
                <div className="section-badge">
                  Pourquoi une liste d'attente ?
                </div>
                <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] font-black tracking-tighter text-noir mb-3 md:mb-4">
                  PARCE QUE CE
                  <br />
                  <span className="font-serif italic text-corail font-semibold">
                    n'est pas un simple replay
                  </span>
                </h2>
                <p className="text-gris mb-6 md:mb-8 text-[14px] md:text-[16px] leading-relaxed">
                  Le lancement de la révolution dans le yoga du visage : une
                  plateforme développée uniquement pour YoGyFace, sur mesure, un
                  nouveau diagnostic pour analyser parfaitement tes causes.
                </p>
              </div>
              <div className="space-y-3 md:space-y-4">
                {whyWaitlist.map((item, i) => (
                  <div
                    key={item.title}
                    className="animate-on-scroll card-hover bg-white rounded-2xl p-4 md:p-6 border border-noir/5 flex gap-4 md:gap-5 group hover:border-corail/15"
                    data-anim="fade"
                    data-delay={`${i * 100 + 200}`}
                  >
                    <div className="w-9 md:w-10 h-9 md:h-10 rounded-xl bg-corail/10 flex items-center justify-center text-corail shrink-0 group-hover:bg-corail group-hover:text-white group-hover:scale-110 transition-all duration-300">
                      <Icon name={item.icon} size={18} />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-[14px] md:text-[16px] tracking-tight mb-1">
                        {item.title}
                      </h3>
                      <p className="text-gris text-xs md:text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Right: photo */}
            <div
              className="animate-on-scroll relative overflow-hidden"
              data-anim="scale"
              data-delay="200"
            >
              <div className="absolute -inset-4 bg-gradient-to-br from-rose/20 to-corail/10 rounded-3xl blur-2xl pointer-events-none opacity-60 hidden md:block" />
              <div className="absolute -top-3 -right-3 w-16 md:w-20 h-16 md:h-20 border-2 border-corail/15 rounded-2xl pointer-events-none hidden sm:block" />
              <div className="img-zoom rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl relative">
                <img
                  src="/laury-handmade.webp"
                  alt="Laury — création artisanale des programmes, stylo et téléphone en main"
                  loading="lazy"
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
