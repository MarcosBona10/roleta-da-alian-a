import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import urekAsset from "@/assets/urek-mascote.png.asset.json";

export type MascotState = "idle" | "spinning" | "winner";

const body = {
  idle: { y: [0, -5, 0, -3, 0], rotate: [0, -2, 0, 2, 0], scale: [1, 1.025, 1], transition: { duration: 3.8, repeat: Infinity, ease: "easeInOut" as const } },
  spinning: { x: [0, 10, 0], rotate: [-12, -18, -12], y: [0, 2, 0], transition: { duration: 0.35, repeat: Infinity } },
  winner: { y: [0, -40, 0, -30, 0], rotate: [0, 8, -8, 0], scale: [1, 1.1, 1], transition: { duration: 1, repeat: Infinity } },
};

export function Mascot({ state }: { state: MascotState }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div className="relative h-36 w-28 sm:h-44 sm:w-36" aria-label="Mascote Urek"
      whileHover={reducedMotion ? undefined : { scale: 1.08, rotate: -5 }}
      whileTap={reducedMotion ? undefined : { scale: 0.94, rotate: 5 }}
      transition={{ type: "spring", stiffness: 180, damping: 12 }}>
      <motion.img src={urekAsset.url} alt="Urek apontando, com cabelo verde e espadas" width={768} height={822}
        className="h-full w-full object-contain" animate={reducedMotion ? { x: 0, y: 0, rotate: 0, scale: 1 } : body[state]} />
      <AnimatePresence>
        {state === "winner" && !reducedMotion &&
          Array.from({ length: 8 }).map((_, i) => (
            <motion.span key={i} className="pointer-events-none absolute left-1/2 top-1/3 text-xl text-gold"
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 70, y: Math.sin((i / 8) * Math.PI * 2) * 70, opacity: 0, scale: 1.3, rotate: 180 }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.08 }} exit={{ opacity: 0 }}>
              ★
            </motion.span>
          ))}
      </AnimatePresence>
      {state === "spinning" && !reducedMotion && (
        <motion.div className="absolute -right-2 top-1/2 font-display text-xs font-bold text-accent" animate={{ opacity: [0, 1, 0], x: [0, 8] }} transition={{ duration: 0.5, repeat: Infinity }}>
          VAI!
        </motion.div>
      )}
    </motion.div>
  );
}
