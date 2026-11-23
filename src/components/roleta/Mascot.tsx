import { motion, AnimatePresence } from "framer-motion";

export type MascotState = "idle" | "spinning" | "winner";

const body = {
  idle: { y: [0, -6, 0, -10, 0], rotate: [0, -4, 0, 4, 0], transition: { duration: 2.4, repeat: Infinity } },
  spinning: { x: [0, 10, 0], rotate: [-12, -18, -12], y: [0, 2, 0], transition: { duration: 0.35, repeat: Infinity } },
  winner: { y: [0, -40, 0, -30, 0], rotate: [0, 8, -8, 0], scale: [1, 1.1, 1], transition: { duration: 1, repeat: Infinity } },
};

const eyes = {
  idle: { x: [0, -3, -3, 3, 3, 0], scaleY: [1, 1, 0.1, 1, 1, 1], transition: { duration: 4, repeat: Infinity } },
  spinning: { x: 3, scaleY: 0.5 },
  winner: { x: 0, scaleY: 1 },
};

export function Mascot({ state }: { state: MascotState }) {
  return (
    <div className="relative h-36 w-28 sm:h-44 sm:w-36" aria-label="Mascote">
      <motion.svg viewBox="0 0 120 150" className="h-full w-full drop-shadow-[0_0_14px_var(--accent)]" animate={body[state]}>
        <defs>
          <linearGradient id="mBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="1" stopColor="var(--primary-deep)" />
          </linearGradient>
          <linearGradient id="mOr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent-hot)" />
          </linearGradient>
        </defs>
        {/* antenna */}
        <line x1="60" y1="14" x2="60" y2="28" stroke="var(--accent)" strokeWidth="3" />
        <motion.circle cx="60" cy="11" r="5" fill="url(#mOr)" animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        {/* head */}
        <rect x="22" y="28" width="76" height="56" rx="20" fill="url(#mBody)" stroke="var(--accent)" strokeWidth="2.5" />
        <rect x="32" y="40" width="56" height="30" rx="12" fill="var(--background)" />
        <motion.g animate={eyes[state]} style={{ originY: "55px" }}>
          {state === "winner" ? (
            <>
              <path d="M40 58 l6 -7 l6 7" stroke="var(--accent)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M68 58 l6 -7 l6 7" stroke="var(--accent)" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <rect x="40" y="49" width="12" height="12" rx="4" fill="var(--accent)" />
              <rect x="68" y="49" width="12" height="12" rx="4" fill="var(--accent)" />
            </>
          )}
        </motion.g>
        {/* headset */}
        <path d="M18 56 a42 42 0 0 1 84 0" stroke="var(--accent)" strokeWidth="4" fill="none" />
        <rect x="12" y="48" width="12" height="22" rx="5" fill="url(#mOr)" />
        <rect x="96" y="48" width="12" height="22" rx="5" fill="url(#mOr)" />
        {/* body */}
        <rect x="34" y="88" width="52" height="40" rx="14" fill="url(#mBody)" stroke="var(--accent)" strokeWidth="2.5" />
        <path d="M52 100 l8 8 l8 -8" stroke="var(--accent)" strokeWidth="3" fill="none" />
        {/* arms */}
        <motion.rect x="14" y="92" width="22" height="9" rx="4.5" fill="url(#mOr)"
          animate={state === "winner" ? { rotate: [-60, -80, -60] } : state === "spinning" ? { rotate: [10, -5, 10] } : { rotate: [0, 10, 0] }}
          transition={{ duration: state === "spinning" ? 0.35 : 1, repeat: Infinity }} style={{ originX: "36px", originY: "96px" }} />
        <motion.rect x="84" y="92" width="22" height="9" rx="4.5" fill="url(#mOr)"
          animate={state === "winner" ? { rotate: [60, 80, 60] } : state === "spinning" ? { rotate: [-10, 5, -10] } : { rotate: [0, -10, 0] }}
          transition={{ duration: state === "spinning" ? 0.35 : 1, repeat: Infinity }} style={{ originX: "84px", originY: "96px" }} />
        {/* legs */}
        <rect x="42" y="128" width="12" height="16" rx="5" fill="var(--primary-deep)" />
        <rect x="66" y="128" width="12" height="16" rx="5" fill="var(--primary-deep)" />
      </motion.svg>
      <AnimatePresence>
        {state === "winner" &&
          Array.from({ length: 8 }).map((_, i) => (
            <motion.span key={i} className="pointer-events-none absolute left-1/2 top-1/3 text-xl text-gold"
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 70, y: Math.sin((i / 8) * Math.PI * 2) * 70, opacity: 0, scale: 1.3, rotate: 180 }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.08 }} exit={{ opacity: 0 }}>
              ★
            </motion.span>
          ))}
      </AnimatePresence>
      {state === "spinning" && (
        <motion.div className="absolute -right-2 top-1/2 font-display text-xs font-bold text-accent" animate={{ opacity: [0, 1, 0], x: [0, 8] }} transition={{ duration: 0.5, repeat: Infinity }}>
          VAI!
        </motion.div>
      )}
    </div>
  );
}
