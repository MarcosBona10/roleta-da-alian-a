import { useLocale } from "@/lib/i18n/LocaleProvider";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { Crown } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function WinnerModal({ winner, rank, onClose }: { winner: string | null; rank: string | null; onClose: () => void }) {
  const { t } = useLocale();
  useEffect(() => {
    if (!winner) return;
    const colors = ["#0052D4", "#1E3A8A", "#FF512F", "#F97316", "#FFD166"];
    confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 }, colors });
    const t = setTimeout(() => {
      confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors });
      confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors });
    }, 400);
    return () => clearTimeout(t);
  }, [winner]);

  return (
    <AnimatePresence>
      {winner && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="border-gradient w-full max-w-md rounded-2xl p-8 text-center shadow-glow-orange"
            initial={{ scale: 0.5, rotate: -8, y: 40 }} animate={{ scale: 1, rotate: 0, y: 0 }} exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }} onClick={(e) => e.stopPropagation()}>
            <motion.div animate={{ y: [0, -8, 0], rotate: [0, -10, 10, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
              <Crown className="mx-auto size-14 text-gold" />
            </motion.div>
            <p className="mt-4 text-lg text-muted-foreground">{t("Parabéns")}</p>
            <p className="font-display text-3xl font-black text-gradient text-glow break-words">{winner}</p>
            <p className="mt-3 text-xl font-semibold">{t("você é o condutor de hoje! Escolha seu convidado VIP.")}</p>
            <Button variant="hero" size="xl" className="mt-6" onClick={onClose}>{t("Fechar")}</Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
