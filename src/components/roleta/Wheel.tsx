import { useLocale } from "@/lib/i18n/LocaleProvider";
import { animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef } from "react";

export type SpinRequest = { id: string; index: number; names: string[]; ranks: (string | null)[] };

let audioCtx: AudioContext | null = null;
function tick() {
  try {
    audioCtx ??= new AudioContext();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = 1400;
    g.gain.setValueAtTime(0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.05);
  } catch {
    /* audio unavailable */
  }
}

function slicePath(i: number, n: number, r: number) {
  if (n === 1) return `M0 ${-r} A${r} ${r} 0 1 1 -0.01 ${-r} Z`;
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
  const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
}

export function Wheel({ names, ranks, spin, sound, onDone }: { names: string[]; ranks: (string | null)[]; spin: SpinRequest | null; sound: boolean; onDone: (winner: string) => void }) {
  const { t } = useLocale();
  const rotation = useMotionValue(0);
  const lastSpin = useRef<string | null>(null);
  const display = spin ? spin.names : names;
  const displayRanks = spin ? spin.ranks : ranks;
  const n = Math.max(display.length, 1);

  useEffect(() => {
    if (!spin || lastSpin.current === spin.id) return;
    lastSpin.current = spin.id;
    const count = spin.names.length;
    const s = 360 / count;
    const current = rotation.get();
    const base = current - (current % 360) + 360 * 8;
    const jitter = (Math.random() - 0.5) * s * 0.6;
    const target = base + (360 - (spin.index + 0.5) * s) + jitter;
    let lastSlice = Math.floor(current / s);
    const controls = animate(rotation, target, {
      duration: 7,
      ease: [0.12, 0.6, 0.1, 1],
      onUpdate: (v) => {
        const sl = Math.floor(v / s);
        if (sl !== lastSlice) {
          lastSlice = sl;
          if (sound) tick();
        }
      },
      onComplete: () => onDone(spin.names[spin.index] ?? ""),
    });
    return () => controls.stop();
  }, [spin, rotation, sound, onDone]);

  const R = 140;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-0 rounded-full bg-gradient-brand opacity-60 blur-2xl" />
      <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2">
        <svg width="34" height="40" viewBox="0 0 34 40"><path d="M17 40 L2 6 Q17 -4 32 6 Z" fill="var(--accent)" stroke="var(--foreground)" strokeWidth="2" /></svg>
      </div>
      <motion.svg viewBox="-150 -150 300 300" className="relative h-full w-full" style={{ rotate: rotation }}>
        <defs>
          <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--primary-deep)" /></linearGradient>
          <linearGradient id="gOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--accent-hot)" /></linearGradient>
          <linearGradient id="gBlack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--wheel-dark)" /><stop offset="1" stopColor="var(--wheel-dark-deep)" /></linearGradient>
        </defs>
        <circle r="148" fill="var(--card)" stroke="url(#gOr)" strokeWidth="4" />
        {display.length === 0 ? (
          <text textAnchor="middle" dy="5" fill="var(--muted-foreground)" fontSize="14" fontFamily="var(--font-display)">{t("Aguardando inscritos")}</text>
        ) : (
          display.map((name, i) => {
            const mid = ((i + 0.5) / n) * 360;
            const fs = n > 40 ? 7 : n > 20 ? 9 : n > 10 ? 11 : 13;
            return (
              <g key={`${name}-${i}`}>
                <path d={slicePath(i, n, R)} fill={i % 3 === 0 ? "url(#gBlue)" : i % 3 === 1 ? "url(#gBlack)" : "url(#gOr)"} stroke="var(--background)" strokeWidth="1.5" />
                <g transform={`rotate(${mid - 90})`}>
                  <text x={R - 10} textAnchor="end" dy="-1" fontSize={fs} fontWeight="700" fill="var(--wheel-label)" stroke="var(--wheel-label-outline)" strokeWidth="1" paintOrder="stroke fill" strokeLinejoin="round" fontFamily="var(--font-sans)">
                    {name.length > 14 ? name.slice(0, 13) + "…" : name}
                  </text>
                </g>
              </g>
            );
          })
        )}
        <circle r="22" fill="var(--background)" stroke="url(#gOr)" strokeWidth="4" />
        <text textAnchor="middle" dy="2.5" fontSize="6" fill="var(--accent)" fontFamily="var(--font-display)" fontWeight="900">LAST WAR</text>
      </motion.svg>
    </div>
  );
}
