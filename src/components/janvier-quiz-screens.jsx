import { Fragment, useEffect, useState } from "react";
import { resolve, vfBand, vfScore } from "../lib/janvier-quiz";
import { JV, Sparkle } from "./janvier-ui";

/**
 * Écrans d'enseignement du quiz froides (info, vrai ou faux, score, loader).
 * Design : maquette validée par Marin le 21/12 (quiz-lp/maquette-froides).
 */

/** Typo française : espace insécable avant ? ! : ; » et après «. */
export const fr = (t) => (typeof t === "string" ? t.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : t);

/** « **gras** » → <b>, « \n » → <br>. */
export function Rich({ text }) {
  if (!text) return null;
  return String(text)
    .split("\n")
    .map((line, i) => (
      <Fragment key={i}>
        {i > 0 && <br />}
        {line.split(/\*\*(.+?)\*\*/g).map((part, j) => (j % 2 ? <b key={j} className="font-semibold text-white">{part}</b> : part))}
      </Fragment>
    ));
}

export const primaryBtn =
  "rounded-full px-7 py-4 font-display font-bold text-[16px] tracking-tight shadow-[0_12px_30px_rgba(209,162,86,0.3)] transition hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0";

function Cta({ children, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`mt-8 w-full ${primaryBtn}`} style={{ background: JV.or, color: JV.nuit }}>
      {children} →
    </button>
  );
}

function Title({ step, answers }) {
  return (
    <>
      {step.eyebrow && (
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: JV.orClair }}>
          {step.eyebrow}
        </p>
      )}
      <h2 className="mt-3 font-display font-black uppercase tracking-tight text-[clamp(1.75rem,6vw,2.5rem)] leading-[1]">
        {fr(resolve(step.title, answers))}
        <em className="mt-1 block font-serif normal-case italic font-semibold text-[clamp(1.75rem,6vw,2.5rem)] leading-[1.1]" style={{ color: JV.orClair }}>
          {fr(resolve(step.accent, answers))}
        </em>
      </h2>
    </>
  );
}

function Arch({ src, className = "w-[62%]" }) {
  return (
    <div className={`relative mx-auto mt-7 ${className}`}>
      <div className="absolute -inset-2 rounded-t-full border-[1.5px]" style={{ borderColor: JV.or }} />
      <Sparkle size={18} className="absolute -top-4 -left-3" style={{ color: JV.or }} />
      <img src={src} alt="Laury" className="relative block aspect-[4/5] w-full rounded-t-full object-cover object-top bg-[#EEF0F3]" />
    </div>
  );
}

function StudyBox({ study }) {
  return (
    <div className="mt-5 rounded-2xl bg-white/[0.06] px-5 py-4 text-[14.5px] leading-relaxed text-white/85 ring-1" style={{ "--tw-ring-color": `${JV.or}66` }}>
      <p className="mb-1.5 flex items-center gap-2 font-semibold" style={{ color: JV.orClair }}>
        <Sparkle size={13} style={{ color: JV.or }} />
        {study[0]}
      </p>
      <Rich text={study[1]} />
    </div>
  );
}

export function LauryQuote({ text }) {
  return (
    <div className="mt-6 flex items-start gap-3.5">
      <img src="/laury-hero.webp" alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[50%_15%] ring-[1.5px]" style={{ "--tw-ring-color": JV.or }} />
      <p className="font-serif italic text-[20px] leading-snug text-white">
        « {text} »
        <span className="mt-1.5 block font-sans not-italic text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: JV.or }}>
          Laury, ta coach
        </span>
      </p>
    </div>
  );
}

function LoaderBar({ ms = 2400, className = "" }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(t);
  }, []);
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-white/10 ${className}`}>
      <div
        className="h-full rounded-full"
        style={{ width: on ? "100%" : "4%", transition: `width ${ms}ms ease-out`, background: `linear-gradient(90deg, #c8964a, ${JV.orClair})` }}
      />
    </div>
  );
}

export function InfoScreen({ step, answers, onNext }) {
  const body = resolve(step.body, answers);
  return (
    <div>
      <Title step={step} answers={answers} />

      {step.beforeAfter && (
        <>
          <div className="relative mt-7 overflow-hidden rounded-2xl">
            <img src={step.beforeAfter.src} alt="Avant / après d'une cliente" className="block w-full" />
            <span className="absolute bottom-2.5 left-2.5 rounded-full px-3 py-1 text-[12px] font-bold text-white" style={{ background: `${JV.nuit}CC` }}>
              {step.beforeAfter.before}
            </span>
            <span className="absolute bottom-2.5 right-2.5 rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: JV.or, color: JV.nuit }}>
              {step.beforeAfter.after}
            </span>
          </div>
          {step.loader && (
            <>
              <LoaderBar className="mt-5" />
              <p className="mt-2.5 text-center text-[14px] text-white/70">{step.loader}</p>
            </>
          )}
        </>
      )}

      {step.gallery && (
        <>
          <div className="mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
            {step.gallery.map((src) => (
              <img key={src} src={src} alt="Avant / après d'une cliente" loading="lazy" className="w-[78%] max-w-[420px] shrink-0 snap-start rounded-2xl" />
            ))}
          </div>
          {step.galleryNote && <p className="mt-2 text-center text-[12px] text-white/50">{step.galleryNote}</p>}
        </>
      )}

      {step.image && <img src={step.image} alt="" className="mt-7 block w-full rounded-2xl object-cover" loading="lazy" />}
      {step.arch && <Arch src={step.arch} />}

      {body && (
        <p className="mt-6 text-[15.5px] leading-relaxed text-white/85">
          <Rich text={body} />
        </p>
      )}

      {step.cards && (
        <div className="mt-6 grid gap-3">
          {step.cards.map(([title, text, kind]) =>
            kind === "good" ? (
              <div key={title} className="rounded-2xl px-5 py-4 text-[14.5px] leading-relaxed text-[#4a1a2c]" style={{ background: JV.rose }}>
                <b className="mb-0.5 block text-[15.5px]" style={{ color: JV.nuit }}>
                  {title}
                </b>
                {text}
              </div>
            ) : (
              <div key={title} className="rounded-2xl border border-dashed border-white/40 bg-white/[0.05] px-5 py-4 text-[14.5px] leading-relaxed text-white/70">
                <b className="mb-0.5 block text-[15.5px] text-white line-through decoration-[#D1A256aa]">{title}</b>
                {text}
              </div>
            ),
          )}
        </div>
      )}

      {step.study && <StudyBox study={step.study} />}
      {step.quote && <LauryQuote text={step.quote} />}
      {step.note && <p className="mt-4 text-center text-[12px] text-white/50">{step.note}</p>}

      <Cta onClick={onNext}>{step.cta || "Suivant"}</Cta>
    </div>
  );
}

export function TrueFalseScreen({ step, value, onAnswer, onNext, total }) {
  const answered = value === "Vrai" || value === "Faux";
  const isTrue = step.correct === "Vrai";
  return (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: JV.orClair }}>
        Vrai ou faux · {step.n} sur {total}
      </p>
      <div className="mt-5 rounded-3xl bg-white/[0.06] px-5 py-6 ring-1 ring-white/15">
        <h2 className="font-display font-extrabold text-[clamp(1.35rem,4.8vw,1.8rem)] leading-[1.15]">{fr(step.title)}</h2>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {step.options.map((o) => (
          <button
            key={o}
            type="button"
            disabled={answered}
            onClick={() => onAnswer(o)}
            aria-pressed={value === o}
            className={`rounded-2xl py-4 font-display text-[18px] font-extrabold transition ${
              value === o ? "bg-white text-[#3F0A1F]" : "bg-white/[0.07] text-white ring-1 ring-white/20 enabled:hover:bg-white/[0.12]"
            } ${answered && value !== o ? "opacity-50" : ""}`}
          >
            {o}
          </button>
        ))}
      </div>
      {answered && (
        <>
          <div className="mt-5 rounded-2xl px-5 py-4 text-[14.5px] leading-relaxed text-[#3b2330] [&_b]:text-[#5C1230]" style={{ background: JV.creme }} role="status">
            <p className={`mb-1 flex items-center gap-2 font-display text-[17px] font-extrabold ${isTrue ? "text-[#2f6b3f]" : "text-[#a02c3c]"}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full text-[13px] text-white ${isTrue ? "bg-[#2f6b3f]" : "bg-[#a02c3c]"}`}>{isTrue ? "✓" : "✕"}</span>
              {isTrue ? "Vrai !" : "Faux !"}
            </p>
            <Rich text={step.explanation} />
          </div>
          <Cta onClick={onNext}>{step.cta || "Question suivante"}</Cta>
        </>
      )}
    </div>
  );
}

export function ScoreScreen({ step, answers, steps, onNext }) {
  const { score, total } = vfScore(answers, steps);
  const band = vfBand(score);
  return (
    <div>
      <Title step={{ eyebrow: "Ton score", title: "Vrai ou faux", accent: "voici ton résultat" }} answers={answers} />
      <p className="mt-8 text-center font-display font-black leading-none text-[88px]" style={{ color: JV.or }}>
        {score}
        <span className="text-[40px] text-white/60">/{total}</span>
      </p>
      <div className="mt-6 rounded-2xl px-5 py-4 text-[15px] leading-relaxed text-[#4a1a2c]" style={{ background: JV.rose }}>
        <b className="block text-[17px]" style={{ color: JV.nuit }}>
          {band.title}
        </b>
        {band.text}
      </div>
      <Cta onClick={onNext}>{step.cta || "Continuer"}</Cta>
    </div>
  );
}

export function LoaderScreen({ step, answers, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, step.ms || 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      {step.arch && <Arch src={step.arch} className="w-[46%] max-w-[220px]" />}
      <div className="mt-8">
        <Title step={step} answers={answers} />
      </div>
      <LoaderBar ms={step.ms || 2600} className="mt-7 w-[80%]" />
      {step.note && <p className="mt-3 text-[12px] text-white/50">{step.note}</p>}
    </div>
  );
}
