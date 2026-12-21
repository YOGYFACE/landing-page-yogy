import { Fragment, useEffect, useState } from "react";

/**
 * Briques visuelles du launch de janvier (Noël → Nouvel An).
 * Palette des visuels emails : bordeaux nuit, or champagne, crème.
 */
export const JV = {
  nuit: "#3F0A1F",
  bordeaux: "#5C1230",
  or: "#D1A256",
  orClair: "#F1D9A7",
  creme: "#FFF8F4",
  rose: "#F6E4E8",
};

/** Étoile à 4 branches des visuels emails. */
export function Sparkle({ size = 14, className = "", style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        fill="currentColor"
        d="M12 0c.6 5.6 1.9 9.9 12 12-10.1 2.1-11.4 6.4-12 12-.6-5.6-1.9-9.9-12-12C10.1 9.9 11.4 5.6 12 0Z"
      />
    </svg>
  );
}

/** Étoiles dorées éparses en fond (positions fixes : même rendu SSG / client). */
const STARS = [
  [6, 12, 14, 0],
  [18, 78, 10, 1.2],
  [32, 8, 8, 2.1],
  [48, 90, 16, 0.6],
  [70, 18, 12, 1.8],
  [84, 70, 9, 0.3],
  [92, 32, 14, 2.6],
  [60, 52, 7, 1.4],
  [12, 48, 7, 2.9],
];

export function StarField({ className = "", color = JV.or }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {STARS.map(([top, left, size, delay], i) => (
        <Sparkle
          key={i}
          size={size}
          className="absolute animate-pulse-soft"
          style={{
            top: `${top}%`,
            left: `${left}%`,
            color,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Photo dans une arche dorée (comme le visuel « Mon cadeau de Noël »). */
export function GoldArch({ src, alt, className = "", imgClass = "object-cover object-top" }) {
  return (
    <div className={`relative ${className}`}>
      <div
        className="absolute -inset-3 md:-inset-4 rounded-t-full border-[1.5px]"
        style={{ borderColor: JV.or }}
        aria-hidden="true"
      />
      <div className="relative h-full w-full overflow-hidden rounded-t-full bg-[#EEF0F3]">
        <img src={src} alt={alt} className={`h-full w-full ${imgClass}`} />
      </div>
      <Sparkle size={22} className="absolute -top-6 -left-4" style={{ color: JV.or }} />
      <Sparkle size={14} className="absolute top-10 -right-7" style={{ color: JV.or }} />
    </div>
  );
}

/** En-tête minimal : logo seul (pas de nav, pas de sortie de page). */
export function JanvierHeader({ dark = false, onDark = false, children }) {
  return (
    <header
      className="relative z-20 flex items-center justify-between gap-4 px-[5%] py-4"
      style={{ background: dark ? JV.nuit : "transparent" }}
    >
      <img
        src={dark || onDark ? "/logo-yogyface-light.png" : "/logo-yogyface-dark.png"}
        alt="YoGyFace"
        className="h-7 md:h-8 w-auto"
      />
      {children}
    </header>
  );
}

function pad(n) {
  return String(n).padStart(2, "0");
}

/** Temps restant jusqu'à `target` (ms). null au 1er rendu (SSG). */
export function useCountdown(target) {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (left == null) return null;
  const t = Math.floor(left / 1000);
  return {
    d: pad(Math.floor(t / 86400)),
    h: pad(Math.floor((t % 86400) / 3600)),
    m: pad(Math.floor((t % 3600) / 60)),
    s: pad(t % 60),
    done: left === 0,
  };
}

/** Compte à rebours en cases. `tone` : 'dark' (fond bordeaux) ou 'light'. */
export function Countdown({ target, tone = "dark", compact = false }) {
  const c = useCountdown(target);
  const units = [
    [c?.d ?? "--", "jours"],
    [c?.h ?? "--", "heures"],
    [c?.m ?? "--", "min"],
    [c?.s ?? "--", "sec"],
  ];
  const box =
    tone === "dark"
      ? "bg-white/10 text-white ring-1 ring-white/15"
      : "bg-white text-[#5C1230] ring-1 ring-[#5C1230]/10 shadow-sm";
  return (
    <div className="flex items-start justify-center gap-1.5 md:gap-2" aria-label="Temps restant">
      {units.map(([v, l], i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span
              className={`font-display font-black leading-none ${compact ? "text-lg mt-1.5" : "text-2xl mt-2.5"}`}
              style={{ color: JV.or }}
            >
              :
            </span>
          )}
          <div className="text-center">
            <div
              className={`rounded-xl font-display font-black tabular-nums leading-none ${box} ${
                compact ? "min-w-[2.6rem] px-2 py-2 text-[1.2rem]" : "min-w-[3.6rem] px-2.5 py-3 text-[1.7rem] md:text-[2rem]"
              }`}
            >
              {v}
            </div>
            <p
              className={`mt-1 uppercase tracking-[0.14em] ${compact ? "text-[9px]" : "text-[10px]"} ${
                tone === "dark" ? "text-white/55" : "text-noir/45"
              }`}
            >
              {l}
            </p>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** Coche dorée / bordeaux des cartes formules. */
export function Check({ className = "", color = JV.or }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className={`shrink-0 ${className}`} aria-hidden="true">
      <path
        d="M4.5 10.5l3.5 3.5 7.5-8"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Petit sur-titre en serif italique (« Nouvelle année, nouvelle moi »). */
export function Kicker({ children, className = "", color = JV.or }) {
  return (
    <p className={`font-serif italic text-[clamp(1.35rem,3.6vw,2.1rem)] leading-tight ${className}`} style={{ color }}>
      {children}
    </p>
  );
}

/** Garde-fou SSG : true une fois monté côté client (dates, query). */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
