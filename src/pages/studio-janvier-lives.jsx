import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import { captureEvent } from "../lib/analytics";
import { withLeadQuery } from "../lib/lead-query";
import { JANV_LIVES_PACKS, eurosFr } from "../lib/janvier-launch";
import { Check, JV, JanvierHeader, Kicker, Sparkle, StarField } from "../components/janvier-ui";

/**
 * Upsell 1 clic après la formule 199 € (/studio-janvier). La carte du 1er
 * paiement est débitée au clic, sans 2e checkout. ?apercu=1 : relecture, aucun débit.
 */
const LIVE_POINTS = [
  "Je regarde ta pratique et je corrige : la pression, le sens, la respiration",
  "Tu poses tes questions en direct, à moi et à mon équipe",
  "Les replays restent dans ton espace",
];

export default function StudioJanvierLives() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get("cs") || searchParams.get("session_id") || "";
  const carry = (path) => withLeadQuery(path, {}, searchParams);
  const [status, setStatus] = useState("loading");
  const [packs, setPacks] = useState(JANV_LIVES_PACKS);
  const [pick, setPick] = useState("lives-12");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = searchParams.get("apercu") === "1";

  useEffect(() => {
    if (preview) {
      setStatus("ready");
      return;
    }
    if (!sessionId.startsWith("cs_")) {
      navigate(carry("/confirmation-achat-bienvenue"), { replace: true });
      return;
    }
    let cancelled = false;
    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Session introuvable");
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        if (!data.upsell || data.upsell.variant !== "lives") {
          navigate(carry("/confirmation-achat-bienvenue"), { replace: true });
          return;
        }
        if (data.upsell.alreadyTaken) {
          navigate(carry("/confirmation-achat-bienvenue?upsell=1"), { replace: true });
          return;
        }
        if (Array.isArray(data.upsell.packs) && data.upsell.packs.length) setPacks(data.upsell.packs);
        setStatus("ready");
        captureEvent("upsell_view", { variant: "lives" });
      })
      .catch(() => {
        if (!cancelled) navigate(carry("/confirmation-achat-bienvenue"), { replace: true });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, preview]);

  const chosen = packs.find((p) => p.id === pick) || packs[packs.length - 1];

  const accept = async () => {
    if (preview) {
      setError("Aperçu : aucun débit.");
      return;
    }
    setBusy(true);
    setError("");
    captureEvent("upsell_accept", { variant: "lives", pack: chosen.id });
    try {
      const { getDataFastIds } = await import("../lib/analytics");
      const res = await fetch("/api/stripe/upsell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, pack: chosen.id, ...(await getDataFastIds()) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Paiement refusé");
      navigate(carry("/confirmation-achat-bienvenue?upsell=1"), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const skip = () => {
    captureEvent("upsell_skip", { variant: "lives" });
    if (preview) return;
    navigate(carry("/confirmation-achat-bienvenue"), { replace: true });
  };

  return (
    <>
      <SEO title="Une dernière chose" description="Ajoute des lives à ton programme YoGyFace STUDIO." path="/studio-janvier-lives" noindex />
      <section
        className="relative min-h-screen overflow-hidden text-white pb-16"
        style={{ background: `radial-gradient(120% 80% at 50% 0%, ${JV.bordeaux} 0%, ${JV.nuit} 62%)` }}
      >
        <StarField />
        <JanvierHeader onDark />

        {/* Étapes */}
        <div className="relative z-10 mx-auto mt-2 flex max-w-[520px] items-center justify-center gap-3 px-[5%] text-[12px] font-semibold uppercase tracking-[0.12em]">
          <span style={{ color: JV.orClair }}>✓ Paiement validé</span>
          <span className="h-px w-8 bg-white/30" />
          <span className="text-white">Ton option</span>
          <span className="h-px w-8 bg-white/30" />
          <span className="text-white/45">Ton espace</span>
        </div>

        {status === "loading" ? (
          <div className="relative z-10 py-40 text-center text-white/70">Un instant…</div>
        ) : (
          <div className="relative z-10 mx-auto max-w-[760px] px-[5%] pt-10 text-center">
            <Kicker>Bienvenue dans YoGyFace STUDIO ✨</Kicker>
            <h1 className="mt-2 font-display font-black tracking-tighter text-[clamp(2rem,6vw,3.6rem)] leading-[0.95]">
              TU VEUX QUE JE CORRIGE
              <br />
              <span style={{ color: JV.orClair }}>TES GESTES EN LIVE ?</span>
            </h1>
            <p className="mt-5 text-white/80 text-[16px] md:text-[17px] leading-relaxed max-w-[580px] mx-auto">
              Ton programme est prêt à démarrer. Ajoute des lives maintenant, en 1 clic : pas besoin de
              ressaisir ta carte.
            </p>

            <div className="mt-9 grid grid-cols-3 gap-3 md:gap-4" role="radiogroup" aria-label="Nombre de lives">
              {packs.map((p) => {
                const on = p.id === chosen.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPick(p.id)}
                    className={`relative rounded-3xl px-3 py-5 md:py-7 transition ${
                      on ? "bg-white text-[#3F0A1F] shadow-[0_18px_40px_rgba(0,0,0,0.35)] scale-[1.03]" : "bg-white/[0.07] ring-1 ring-white/15 hover:bg-white/[0.12]"
                    }`}
                  >
                    {p.best && (
                      <span
                        className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 font-display font-black text-[10.5px] uppercase tracking-[0.08em]"
                        style={{ background: JV.or, color: JV.nuit }}
                      >
                        Le plus choisi
                      </span>
                    )}
                    <p className="font-display font-black text-[2.4rem] md:text-[3rem] leading-none tracking-tighter">{p.lives}</p>
                    <p className={`text-[13px] ${on ? "text-gris" : "text-white/60"}`}>lives</p>
                    <p className="mt-3 font-display font-black text-[1.4rem] md:text-[1.6rem]" style={{ color: on ? JV.bordeaux : JV.orClair }}>
                      {eurosFr(p.amountCents)} €
                    </p>
                    <p className={`text-[11.5px] ${on ? "text-gris" : "text-white/50"}`}>
                      soit {eurosFr(Math.round(p.amountCents / p.lives))} € le live
                    </p>
                  </button>
                );
              })}
            </div>

            <ul className="mt-9 mx-auto max-w-[520px] space-y-2.5 text-left">
              {LIVE_POINTS.map((t) => (
                <li key={t} className="flex gap-3 text-[15px] text-white/85">
                  <Check className="mt-0.5" /> {t}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={accept}
              disabled={busy}
              className="mt-10 w-full max-w-[520px] rounded-full px-6 py-4 font-display font-bold text-[17px] shadow-[0_12px_30px_rgba(209,162,86,0.35)] transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{ background: JV.or, color: JV.nuit }}
            >
              {busy ? "Un instant…" : `Oui, j'ajoute ${chosen.lives} lives pour ${eurosFr(chosen.amountCents)} €`}
            </button>
            <p className="mt-3 text-[12.5px] text-white/55">
              La carte de ton achat est débitée de {eurosFr(chosen.amountCents)} € en une fois.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-[14px] font-semibold" style={{ color: JV.orClair }}>
                {error}
              </p>
            )}
            <button type="button" onClick={skip} className="mt-7 text-[14px] text-white/60 underline underline-offset-4 hover:text-white">
              Non merci, je commence en autonomie
            </button>

            <p className="mt-12 inline-flex items-center gap-2 text-white/45 text-[12px]">
              <Sparkle size={10} style={{ color: JV.or }} /> Choisis ton pack, puis un seul clic.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
