import { Heart } from "lucide-react";

export const CREDIT_TEXT = "Desenvolvido por: UREK BR - aliança AmGD #2099.";

export function FreeBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
      <Heart className="size-3" /> Ferramenta 100% Gratuita para a Comunidade • Proibido uso comercial
    </span>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t border-border/60 bg-card/40 px-4 py-6 text-center backdrop-blur">
      <p className="font-display text-sm tracking-wide text-gradient">{CREDIT_TEXT}</p>
      <div className="mt-2"><FreeBadge /></div>
    </footer>
  );
}
