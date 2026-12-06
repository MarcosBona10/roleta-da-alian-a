import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useState } from "react";
import brasaoAsset from "@/assets/brasao-amgd.png.asset.json";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export type MascotState = "idle" | "spinning" | "winner";

// Ciclo: tigres se atacam (0–55%), brasão pula (55–80%), "SPIN!" aparece no pulo.
const CYCLE = 3.4;
const loop = { duration: CYCLE, repeat: Infinity, ease: "easeInOut" as const };

export function Mascot({ state, src, expandable }: { state: MascotState; src?: string | null | undefined; expandable?: boolean }) {
  const img = src || brasaoAsset.url;
  const reduced = useReducedMotion();
  const { t } = useLocale();
  const [reacting, setReacting] = useState(false);
  const [zoom, setZoom] = useState(false);
  const fast = state === "spinning";
  const speed = fast ? 0.45 : 1;
  const celebrate = (state === "winner" || reacting) && !reduced;
  const alt = src ? t("Brasão da aliança") : t("Brasão AMGD Armagedoom com coroa e dois tigres vermelhos");
  const label = src ? t("Brasão da aliança") : t("Brasão da aliança AMGD");

  const tiger = (dir: 1 | -1) =>
    reduced ? {} : {
      x: [0, 7 * dir, -2 * dir, 9 * dir, 0, 0, 0],
      y: [0, -3, 0, -4, 0, 0, 0],
      rotate: [0, 6 * dir, -2 * dir, 8 * dir, 0, 0, 0],
      transition: { ...loop, duration: CYCLE * speed, times: [0, 0.12, 0.22, 0.34, 0.5, 0.8, 1] },
    };

  const crest = reduced ? {} : state === "winner" || reacting
    ? { y: [0, -34, 0, -22, 0], rotate: [0, -6, 6, 0, 0], scale: [1, 1.12, 1, 1.06, 1], transition: { duration: 1.1, repeat: reacting ? 0 : Infinity } }
    : { y: [0, 0, -26, 0, -6, 0], scale: [1, 1, 1.08, 0.96, 1.02, 1], transition: { ...loop, duration: CYCLE * speed, times: [0, 0.55, 0.65, 0.74, 0.8, 1] } };

  const half = (side: "left" | "right") => (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0"
      style={{ clipPath: side === "left" ? "polygon(2% 12%, 49% 12%, 49% 48%, 2% 48%)" : "polygon(51% 12%, 98% 12%, 98% 48%, 51% 48%)", transformOrigin: side === "left" ? "45% 35%" : "55% 35%" }}
      animate={tiger(side === "left" ? 1 : -1)}>
      <img src={img} alt="" className="h-full w-full object-contain" draggable={false} />
    </motion.div>
  );

  return (
    <>
      <motion.div className="relative h-36 w-36 sm:h-44 sm:w-44" whileHover={reduced ? {} : { scale: 1.06 }} whileTap={reduced ? {} : { scale: 0.94 }}>
        <motion.div className="pointer-events-none absolute -bottom-1 left-1/4 h-2 w-1/2 rounded-full bg-primary/30 blur-sm"
          animate={reduced ? {} : { scaleX: [1, 1, 0.6, 1, 1], opacity: [0.6, 0.6, 0.25, 0.6, 0.6] }} transition={{ ...loop, duration: CYCLE * speed, times: [0, 0.55, 0.65, 0.74, 1] }} />
        <button type="button" className="relative h-full w-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={expandable ? `${label} — ${t("Clique para ampliar")}` : label} title={expandable ? t("Clique para ampliar") : label}
          onClick={() => { if (!reduced) setReacting(true); if (expandable) setZoom(true); }}>
          <motion.div className="relative h-full w-full origin-bottom" animate={crest} onAnimationComplete={() => { if (reacting) setReacting(false); }}>
            <img src={img} alt={alt} width={1254} height={1254} className="h-full w-full object-contain drop-shadow-[0_0_14px_rgba(249,115,22,0.45)]" draggable={false} />
            {!src && half("left")}
            {!src && half("right")}
          </motion.div>
        </button>
        {!reduced && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 -top-3 text-center font-display text-2xl font-black italic tracking-wider text-accent drop-shadow-[0_0_10px_rgba(249,115,22,0.9)]"
            animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.4, 0.4, 1.3, 1, 0.8], y: [10, 10, -8, -12, -16] }}
            transition={{ ...loop, duration: CYCLE * speed, times: [0, 0.58, 0.66, 0.82, 0.92] }}>
            SPIN!
          </motion.div>
        )}
        <AnimatePresence>
          {celebrate && Array.from({ length: 8 }).map((_, i) => (
            <motion.span key={i} className="pointer-events-none absolute left-1/2 top-1/3 text-xl text-gold"
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 80, y: Math.sin((i / 8) * Math.PI * 2) * 80, opacity: 0, scale: 1.3, rotate: 180 }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.08 }} exit={{ opacity: 0 }}>★</motion.span>
          ))}
        </AnimatePresence>
      </motion.div>
      {expandable && (
        <Dialog open={zoom} onOpenChange={setZoom}>
          <DialogContent className="w-auto max-w-none gap-0 border-0 bg-transparent p-0 shadow-none sm:rounded-none">
            <DialogTitle className="sr-only">{label}</DialogTitle>
            <img src={img} alt={alt} draggable={false}
              className="max-h-[82vh] max-w-[92vw] h-auto w-auto object-contain rounded-2xl drop-shadow-[0_0_36px_rgba(249,115,22,0.45)]" />
            <p className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-white/75 sm:text-sm">{t("Clique fora para fechar")}</p>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
