import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import urekAsset from "@/assets/urek-mascote.png.asset.json";

export type MascotState = "idle" | "spinning" | "winner";

const body = {
  idle: { x: [0, -4, 3, 0, 0], y: [0, -8, 0, -16, 0], rotate: [0, -5, 4, -3, 0], scale: [1, 1.035, 1, 1.045, 1], transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut" as const } },
  spinning: { x: [0, 12, 0], rotate: [-8, -18, -8], y: [0, -8, 0], scale: [1, 1.04, 1], transition: { duration: 0.45, repeat: Infinity, ease: "easeInOut" as const } },
  winner: { y: [0, -40, 0, -30, 0], rotate: [0, 8, -8, 0], scale: [1, 1.1, 1], transition: { duration: 1, repeat: Infinity } },
};

export function Mascot({ state }: { state: MascotState }) {
  const reducedMotion = useReducedMotion();
  const [reacting, setReacting] = useState(false);
  const celebrate = (state === "winner" || reacting) && !reducedMotion;
  return (
    <motion.div className="relative h-36 w-28 sm:h-44 sm:w-36"
      whileHover={reducedMotion ? {} : { scale: 1.08, rotate: -5 }}
      whileTap={reducedMotion ? {} : { scale: 0.94, rotate: 5 }}
      transition={{ type: "spring", stiffness: 180, damping: 12 }}>
      <motion.div className="pointer-events-none absolute bottom-0 left-1/4 h-2 w-1/2 rounded-full bg-primary/25 blur-sm"
        animate={reducedMotion ? {} : { scaleX: [1, 0.75, 1], opacity: [0.6, 0.3, 0.6] }} transition={{ duration: state === "idle" ? 2.25 : 0.5, repeat: Infinity }} />
      <Button asChild variant="ghost" className="relative h-full w-full p-0 hover:bg-transparent" aria-label="Brincar com Urek" title="Brincar com Urek" onClick={() => { if (!reducedMotion) setReacting(true); }}>
        <motion.button type="button" whileTap={reducedMotion ? {} : { scale: 0.92 }}>
          <motion.img src={urekAsset.url} alt="Urek apontando, com cabelo verde e espadas" width={768} height={822}
            className="h-full w-full origin-bottom object-contain" draggable={false}
            animate={reducedMotion ? { x: 0, y: 0, rotate: 0, scale: 1 } : reacting ? { x: [0, -7, 7, 0], y: [0, -32, 0, -15, 0], rotate: [0, -12, 12, -6, 0], scale: [1, 1.12, 1], transition: { duration: 1.1 } } : body[state]}
            onAnimationComplete={() => { if (reacting) setReacting(false); }} />
        </motion.button>
      </Button>
      <AnimatePresence>
        {celebrate &&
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
