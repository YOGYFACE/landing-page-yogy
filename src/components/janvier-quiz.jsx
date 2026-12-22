import { useEffect, useMemo, useRef, useState } from "react";
import { clearQuizProgress, loadQuizProgress, saveQuizProgress, sendQuizProgress } from "../lib/janvier-quiz-progress.js";
import { captureEvent } from "../lib/analytics";
import { isValidEmail } from "../lib/stripe-checkout";
import {
  QUIZ_COPY,
  QUIZ_VARIANTS,
  isQuestion,
  resolve,
  stepAnswered,
  toggleMulti,
  visibleSteps,
} from "../lib/janvier-quiz";
import { JANV_DRAW_WINNERS } from "../lib/janvier-launch";
import { Check, JV, Kicker, Sparkle, StarField } from "./janvier-ui";
import { InfoScreen, LoaderScreen, ScoreScreen, TrueFalseScreen, fr, primaryBtn } from "./janvier-quiz-screens";

/** Photo → JPEG 1400 px max, base64 sans préfixe (~300 ko). */
function compressPhoto(file) {
  return new Promise((resolveP, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1400;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const dataUrl = c.toDataURL("image/jpeg", 0.85);
      resolveP({ type: "image/jpeg", data: dataUrl.split(",")[1], preview: dataUrl });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("photo"));
    };
    img.src = url;
  });
}

function OptionButton({ label, selected, onClick, multi, compact, dimmed }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full flex items-center gap-3 rounded-2xl text-left transition ${
        compact ? "px-4 py-1 text-[13.5px] leading-snug md:py-1.5 md:text-[15px]" : "px-5 py-3 md:py-3.5 text-[15px] md:text-[16px]"
      } ${dimmed ? "opacity-45" : ""} ${
        selected
          ? "bg-white text-[#3F0A1F] font-semibold ring-2 ring-[#D1A256] shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
          : "bg-[#FFF8F4] text-[#3F0A1F] ring-1 ring-[#5C1230]/10 hover:bg-white"
      }`}
    >
      <span
        className={`grid place-items-center shrink-0 w-5 h-5 ${multi ? "rounded-md" : "rounded-full"} ${
          selected ? "bg-[#5C1230]" : "ring-1 ring-[#5C1230]/35"
        }`}
      >
        {selected && <Check color="#fff" className="w-3.5 h-3.5" />}
      </span>
      {label}
    </button>
  );
}

/** Grille des schémas : 2 ou 3 colonnes, lignes égales qui remplissent la hauteur. */
function imageGrid(n) {
  const cols = n <= 2 || n === 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  return { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` };
}

/** Option illustrée d'un schéma (questions zone et problème). */
function ImageOptionButton({ label, src, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full h-full min-h-0 flex flex-col overflow-hidden rounded-2xl text-left transition ${
        selected
          ? "bg-white text-[#3F0A1F] font-semibold ring-2 ring-[#E9C77B] shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
          : "bg-[#FFF8F4] text-[#3F0A1F] ring-1 ring-[#5C1230]/10 hover:bg-white"
      }`}
    >
      <span className="relative block min-h-0 flex-1 bg-[#FFF8F4]">
        <img src={src} alt="" width="560" height="840" className="absolute inset-0 h-full w-full object-contain" />
      </span>
      <span className="flex shrink-0 items-center gap-2 px-2.5 py-2 text-[13px] md:text-[14.5px] leading-tight">
        <span
          className={`grid place-items-center shrink-0 w-4 h-4 rounded-full ${selected ? "bg-[#5C1230]" : "ring-1 ring-[#5C1230]/35"}`}
        >
          {selected && <Check color="#fff" className="w-3 h-3" />}
        </span>
        {label}
      </span>
    </button>
  );
}

/**
 * Quiz plein écran. `lead` : email, prenom, phone, airtableRecordID de l'URL.
 * Réponses gardées dans le navigateur (reprise après fermeture) et envoyées au
 * serveur au fil de l'eau (/api/janvier/quiz/progress, Statut « En cours »).
 * Envoi final (réponses + photo + contact) vers /api/janvier/quiz.
 */
export default function JanvierQuiz({ variant = "chaudes", lead = {}, onClose }) {
  const steps = QUIZ_VARIANTS[variant];
  const [initial] = useState(() => loadQuizProgress(variant));
  const sessionId = initial.sessionId;
  const [answers, setAnswers] = useState(initial.answers);
  const [index, setIndex] = useState(initial.index);
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [contact, setContact] = useState({
    prenom: lead.prenom || "",
    email: lead.email || "",
    phone: lead.phone || "",
  });
  const [status, setStatus] = useState(initial.status); // quiz | contact | sending | done
  const [error, setError] = useState("");
  const advanceTimer = useRef(null);

  const visible = useMemo(() => visibleSteps(steps, answers), [steps, answers]);
  const step = visible[Math.min(index, visible.length - 1)];
  // Barre : tous les écrans (+ contact). « Question n sur N » : questions seules.
  const screens = visible.length + 1;
  const position = status === "quiz" ? index + 1 : screens;
  const qTotal = visible.filter(isQuestion).length;
  const qNumber = visible.slice(0, index + 1).filter(isQuestion).length;
  const tfTotal = visible.filter((s) => s.type === "tf").length;

  useEffect(() => {
    captureEvent("janv_quiz_start", { variant });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      clearTimeout(advanceTimer.current);
    };
  }, [variant]);

  // Navigateur : à chaque réponse ou écran.
  useEffect(() => {
    if (status === "quiz" || status === "contact") saveQuizProgress(variant, { sessionId, answers, index, status });
  }, [variant, sessionId, answers, index, status]);

  // Serveur : quelques secondes après la dernière réponse, et à la fermeture de la page.
  const pendingSync = useRef(null);
  const syncTimer = useRef(null);
  useEffect(() => {
    const email = (lead.email || contact.email || "").trim();
    if (status === "done" || !Object.keys(answers).length) return;
    if (!lead.airtableRecordID && !isValidEmail(email)) return;
    pendingSync.current = {
      sessionId,
      segment: variant,
      airtableRecordID: lead.airtableRecordID || "",
      email,
      prenom: (lead.prenom || contact.prenom || "").trim(),
      answers,
    };
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      if (pendingSync.current) sendQuizProgress(pendingSync.current);
      pendingSync.current = null;
    }, 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);
  useEffect(() => {
    const flush = (e) => {
      if (e.type === "visibilitychange" && document.visibilityState !== "hidden") return;
      clearTimeout(syncTimer.current);
      if (pendingSync.current) sendQuizProgress(pendingSync.current, { beacon: true });
      pendingSync.current = null;
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
      clearTimeout(syncTimer.current);
    };
  }, []);

  const next = () => {
    clearTimeout(advanceTimer.current);
    if (index + 1 < visible.length) setIndex(index + 1);
    else setStatus("contact");
    captureEvent("janv_quiz_step", { variant, step: step?.id });
  };

  // Retour : saute les écrans de chargement (ils repartiraient tout seuls).
  const prevIndex = (from) => {
    let i = from - 1;
    while (i > 0 && visible[i]?.type === "loader") i -= 1;
    return Math.max(0, i);
  };
  const back = () => {
    clearTimeout(advanceTimer.current);
    if (status === "contact") {
      setStatus("quiz");
      setIndex(prevIndex(visible.length));
    } else if (index > 0) setIndex(prevIndex(index));
  };

  const setAnswer = (id, value) => {
    setAnswers((a) => {
      const out = { ...a, [id]: value };
      // Changer de zone efface le problème lié (ses choix dépendent de la zone).
      if (id === "zone") delete out.probleme;
      return out;
    });
  };

  const pickSingle = (option) => {
    setAnswer(step.id, option);
    clearTimeout(advanceTimer.current);
    const at = index;
    const vis = visibleSteps(steps, { ...answers, [step.id]: option });
    captureEvent("janv_quiz_step", { variant, step: step.id });
    // Petit délai : la sélection se voit avant de passer à la suite.
    advanceTimer.current = setTimeout(() => {
      if (at + 1 < vis.length) setIndex(at + 1);
      else setStatus("contact");
    }, 260);
  };

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    try {
      setPhoto(await compressPhoto(file));
    } catch {
      setPhotoError("Cette photo n'a pas pu être lue. Essaie une autre, ou passe cette étape.");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(contact.email)) {
      setError("Indique une adresse email valide.");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/janvier/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segment: variant,
          email: contact.email.trim(),
          prenom: contact.prenom.trim(),
          phone: contact.phone.trim(),
          airtableRecordID: lead.airtableRecordID || "",
          sessionId,
          answers,
          ...(photo ? { photo: { type: photo.type, data: photo.data } } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "envoi");
      captureEvent("janv_quiz_done", { variant, photo: !!photo });
      clearTimeout(syncTimer.current);
      pendingSync.current = null;
      clearQuizProgress(variant);
      setStatus("done");
    } catch (err) {
      setError(
        err.message && err.message !== "envoi"
          ? err.message
          : "Tes réponses n'ont pas pu être envoyées. Réessaie dans un instant.",
      );
      setStatus("contact");
    }
  };

  const value = step ? answers[step.id] : undefined;
  const options = step ? resolve(step.options, answers) || [] : [];

  return (
    <div
      className="fixed inset-0 z-[60] overflow-hidden text-white"
      style={{ background: `radial-gradient(120% 80% at 50% 0%, ${JV.bordeaux} 0%, ${JV.nuit} 62%)` }}
      role="dialog"
      aria-modal="true"
      aria-label="Quiz visage"
    >
      <StarField className="opacity-60" />
      <div className="relative z-10 mx-auto flex h-full max-w-[640px] flex-col px-[5%]">
        {/* En-tête : retour, progression, fermer */}
        <div className="shrink-0 z-10 -mx-[5%] px-[5%] pt-3 pb-2.5" style={{ background: `${JV.nuit}E6` }}>
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={back}
              disabled={status === "done" || (status === "quiz" && index === 0)}
              className="text-[14px] text-white/70 hover:text-white disabled:invisible"
            >
              ← Retour
            </button>
            <img src="/logo-yogyface-light.png" alt="YoGyFace" className="h-6 w-auto" />
            <button type="button" onClick={onClose} className="text-[22px] leading-none text-white/60 hover:text-white" aria-label="Fermer le quiz">
              ×
            </button>
          </div>
          {status !== "done" && (
            <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.round((position / screens) * 100)}%`, background: JV.or }}
              />
            </div>
          )}
        </div>

        <div className="-mx-[5%] flex min-h-0 flex-1 flex-col overflow-y-auto px-[5%] pb-5">
        {status === "quiz" && step && !isQuestion(step) && (
          <div className="flex-1 pt-4 md:pt-8" key={step.id}>
            {step.type === "info" && <InfoScreen step={step} answers={answers} onNext={next} />}
            {step.type === "tf" && (
              <TrueFalseScreen
                step={step}
                total={tfTotal}
                value={value}
                onAnswer={(o) => {
                  setAnswer(step.id, o);
                  captureEvent("janv_quiz_vf", { variant, step: step.id, correct: o === step.correct });
                }}
                onNext={next}
              />
            )}
            {step.type === "score" && <ScoreScreen step={step} answers={answers} steps={visible} onNext={next} />}
            {step.type === "loader" && <LoaderScreen step={step} answers={answers} onDone={next} />}
          </div>
        )}

        {status === "quiz" && step && isQuestion(step) && (
          <div className="flex min-h-0 flex-1 flex-col pt-4 md:pt-8" key={step.id}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: JV.orClair }}>
              {step.eyebrow ? `${step.eyebrow} · ` : ""}Question {qNumber} sur {qTotal}
            </p>
            <h2 className="mt-2 font-display font-black tracking-tight text-[clamp(1.45rem,5vw,2.2rem)] leading-[1.05]">
              {fr(resolve(step.title, answers))}
            </h2>
            {step.why && (
              <p className="mt-2 text-[13px] md:text-[14px] leading-snug text-white/80">
                <span className="font-semibold" style={{ color: JV.orClair }}>
                  Pourquoi je te demande ça ·{" "}
                </span>
                {step.why}
              </p>
            )}
            {step.hint && <p className="mt-1 text-white/65 text-[13px] leading-snug">{step.hint}</p>}

            {step.type === "single" && (
              <div
                className={
                  step.images
                    ? "mt-4 grid min-h-[260px] flex-1 gap-2.5"
                    : `mt-5 ${step.columns === 2 ? "grid grid-cols-2 gap-2" : "space-y-2"}`
                }
                style={step.images ? imageGrid(options.length) : undefined}
              >
                {options.map((o) =>
                  step.images?.[o] ? (
                    <ImageOptionButton key={o} label={o} src={step.images[o]} selected={value === o} onClick={() => pickSingle(o)} />
                  ) : (
                    <OptionButton key={o} label={o} selected={value === o} onClick={() => pickSingle(o)} />
                  ),
                )}
              </div>
            )}

            {step.type === "multi" && (
              <>
                <div className={`${step.compact ? "mt-3" : "mt-4"} ${step.compact ? "space-y-1.5" : "space-y-2"}`}>
                  {options.map((o) => {
                    const sel = (value || []).includes(o);
                    const full = step.max && (value || []).filter((x) => x !== step.exclusive).length >= step.max;
                    return (
                      <OptionButton
                        key={o}
                        multi
                        compact={step.compact}
                        label={o}
                        selected={sel}
                        dimmed={full && !sel && o !== step.exclusive}
                        onClick={() => setAnswer(step.id, toggleMulti(value || [], o, step.exclusive, step.max))}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={next}
                  disabled={!stepAnswered(step, value, answers)}
                  className={`mt-5 w-full ${primaryBtn}`}
                  style={{ background: JV.or, color: JV.nuit }}
                >
                  Continuer →
                </button>
              </>
            )}

            {step.type === "text" && (
              <>
                <textarea
                  value={value || ""}
                  onChange={(e) => setAnswer(step.id, e.target.value.slice(0, step.maxLength || 500))}
                  rows={5}
                  placeholder="Par exemple : mes rides du lion me donnent un air sévère…"
                  className="mt-5 w-full rounded-2xl bg-white px-5 py-4 text-noir text-[15.5px] outline-none ring-2 ring-transparent focus:ring-[#D1A256]"
                />
                <p className="mt-1.5 text-right text-[12px] text-white/45">
                  {(value || "").length} / {step.maxLength || 500}
                </p>
                <button type="button" onClick={next} className={`mt-5 w-full ${primaryBtn}`} style={{ background: JV.or, color: JV.nuit }}>
                  {String(value || "").trim() ? "Continuer →" : "Passer cette question →"}
                </button>
              </>
            )}

            {step.type === "photo" && (
              <>
                <div className="mt-5 rounded-3xl bg-[#FFF8F4] text-[#3F0A1F] p-4 text-center">
                  {photo ? (
                    <img src={photo.preview} alt="Ta photo" className="mx-auto max-h-[32vh] rounded-2xl object-contain" />
                  ) : (
                    <div className="py-4">
                      <Sparkle size={26} className="mx-auto" style={{ color: JV.or }} />
                      <p className="mt-3 text-[#3F0A1F]/75 text-[14.5px]">De face, cheveux attachés, à la lumière du jour.</p>
                    </div>
                  )}
                  <label className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#5C1230] text-white px-5 py-2.5 text-[14px] font-semibold hover:bg-[#3F0A1F]">
                    {photo ? "Changer de photo" : "Choisir ou prendre une photo"}
                    <input type="file" accept="image/*" capture="user" onChange={onPhoto} className="sr-only" />
                  </label>
                  {photoError && <p className="mt-3 text-[13px] text-[#a02c3c]">{photoError}</p>}
                  <p className="mt-4 text-[12px] text-[#3F0A1F]/55">
                    Ta photo reste privée : elle ne sera jamais utilisée ailleurs que pour te faire mon retour vidéo.
                  </p>
                </div>
                <button type="button" onClick={next} disabled={!photo} className={`mt-5 w-full ${primaryBtn}`} style={{ background: JV.or, color: JV.nuit }}>
                  Continuer avec ma photo →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    next();
                  }}
                  className="mt-4 w-full rounded-full px-6 py-3.5 text-[15px] font-semibold text-white ring-1 ring-white/30 hover:bg-white/10"
                >
                  Passer cette étape
                </button>
              </>
            )}
          </div>
        )}

        {(status === "contact" || status === "sending") && (
          <form onSubmit={submit} className="flex-1 pt-8 md:pt-12">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: JV.orClair }}>
              Dernière étape
            </p>
            <h2 className="mt-3 font-display font-black tracking-tight text-[clamp(1.6rem,5.4vw,2.3rem)] leading-[1.05]">
              {fr(QUIZ_COPY[variant]?.contactTitle)}
            </h2>
            <p className="mt-3 text-white/65 text-[15px]">Vérifie tes coordonnées, puis valide.</p>
            <div className="mt-5 space-y-3">
              {[
                ["prenom", "Prénom", "text", "given-name"],
                ["email", "Email", "email", "email"],
                ["phone", "Téléphone (facultatif)", "tel", "tel"],
              ].map(([k, label, type, auto]) => (
                <label key={k} className="block">
                  <span className="text-[13px] text-white/70">{label}</span>
                  <input
                    type={type}
                    autoComplete={auto}
                    required={k === "email"}
                    value={contact[k]}
                    onChange={(e) => setContact((c) => ({ ...c, [k]: e.target.value }))}
                    className="mt-1 w-full rounded-2xl bg-white px-5 py-3.5 text-noir text-[15.5px] outline-none ring-2 ring-transparent focus:ring-[#D1A256]"
                  />
                </label>
              ))}
            </div>
            {error && (
              <p role="alert" className="mt-4 text-[14px] font-semibold" style={{ color: JV.orClair }}>
                {error}
              </p>
            )}
            <button type="submit" disabled={status === "sending"} className={`mt-6 w-full ${primaryBtn}`} style={{ background: JV.or, color: JV.nuit }}>
              {status === "sending" ? "Envoi en cours…" : QUIZ_COPY[variant]?.submit || "J'envoie mes réponses ✨"}
            </button>
            <p className="mt-4 text-center text-[12px] text-white/45">
              Tu recevras mes emails. Désinscription possible à tout moment.
            </p>
          </form>
        )}

        {status === "done" && (
          <div className="flex-1 pt-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ background: JV.or, color: JV.nuit }}>
              ✓ C'est envoyé
            </span>
            <Kicker className="mt-6">Merci{contact.prenom ? ` ${contact.prenom}` : ""} !</Kicker>
            <h2 className="mt-2 font-display font-black tracking-tighter text-[clamp(2rem,6vw,3rem)] leading-[0.95]">
              TU PARTICIPES AU TIRAGE
            </h2>
            <div className="mt-6 space-y-3 text-left">
              {[
                ["Dimanche 27 décembre", `Tu reçois ta routine personnalisée, basée sur tes réponses. Et si tu fais partie des ${JANV_DRAW_WINNERS} tirées au sort, mon retour vidéo personnel.`],
                ["D'ici là", "Garde un œil sur ta boîte mail 🎄 C'est là que tout arrive."],
              ].map(([when, text]) => (
                <div key={when} className="flex gap-4 rounded-2xl bg-[#FFF8F4] px-5 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                  <Sparkle size={16} className="mt-1 shrink-0" style={{ color: JV.or }} />
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: JV.bordeaux }}>
                      {when}
                    </p>
                    <p className="text-[#3b2330] text-[15px] leading-relaxed">{text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 font-serif italic text-[20px]" style={{ color: JV.orClair }}>
              Laury, ta coach 🍃
            </p>
            <button type="button" onClick={onClose} className="mt-5 text-[14px] text-white/60 underline underline-offset-4 hover:text-white">
              Fermer
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
