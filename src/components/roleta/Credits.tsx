import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Heart } from "lucide-react";

export const CREDIT_TEXT = "Desenvolvido por: UREK BR - aliança AmGD #2099.";

export function FreeBadge() {
  const { t } = useLocale();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
      <Heart className="size-3" /> {t("Ferramenta 100% Gratuita para a Comunidade • Proibido uso comercial")}
    </span>
  );
}

export function Footer() {
  const { t } = useLocale();
  return (
    <footer className="mt-12 border-t border-border/60 bg-card/40 px-4 py-6 text-center backdrop-blur">
      <p className="font-display text-sm tracking-wide text-gradient">{t("Ferramenta de Sorteio — Last War")}</p>
      <p className="mt-1 text-sm text-foreground">{t("Desenvolvido por Urek Br (Servidor 2099) • © 2026")}</p>
      <p className="mt-1 text-xs text-muted-foreground">{t("Uso exclusivo e gratuito para a comunidade. Proibida a comercialização.")}</p>
      <p className="mx-auto mt-3 max-w-2xl text-xs text-muted-foreground">{t("Trilha Sonora: \"You Dropped a Bomb on Me\" — The Gap Band (Composição: Charlie Wilson, Ronnie Wilson, Rudy Taylor • © 1982 Mercury Records / Universal Music Group).")}</p>
      <p className="mx-auto mt-2 max-w-2xl text-[11px] text-muted-foreground/80">{t("Aviso legal: Projeto independente feito por fã, sem vínculo oficial, patrocínio ou endosso de Last War: Survival Game ou de seus desenvolvedores.")}</p>
    </footer>
  );
}
