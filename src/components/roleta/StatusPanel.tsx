import { Activity } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { patentes, type Patente } from "@/lib/rooms";

type Props = { ranks: (Patente | null)[]; max: number; open: boolean };

export function StatusPanel({ ranks, max, open }: Props) {
  const { t } = useLocale();
  const count = ranks.length;
  const pct = Math.min(100, Math.round((count / max) * 100));
  const nearFull = pct >= 90;
  const ready = count >= 2;
  const census = [...patentes].reverse().map((r) => ({ r, n: ranks.filter((x) => x === r).length }));
  return (
    <section className="border-gradient rounded-2xl p-5" aria-label={t("Status da sala")}>
      <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase"><Activity className="size-4 text-primary" /> {t("Status da sala")}</h2>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="font-display text-3xl font-bold tabular-nums">{count}<span className="text-base text-muted-foreground"> / {max}</span></p>
        <p className={`font-display text-lg font-bold tabular-nums ${nearFull ? "text-accent" : "text-primary"}`}>{pct}%</p>
      </div>
      <p className="text-xs uppercase text-muted-foreground">{t("vagas preenchidas")}</p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={count} aria-label={t("vagas preenchidas")}>
        <div className={`h-full rounded-full bg-linear-to-r from-primary to-accent transition-all duration-500 ${nearFull ? "shadow-glow-orange" : ""}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-4 grid gap-2 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <span className={`size-2.5 shrink-0 rounded-full motion-safe:animate-pulse ${open ? "bg-green-500" : "bg-red-500"}`} />
          {open ? t("Inscrições abertas") : t("Inscrições fechadas")}
        </p>
        <p className={ready ? "text-primary" : "text-muted-foreground"}>{ready ? t("Pronta para girar") : t("Aguardando mínimo de 2 inscritos")}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {census.map(({ r, n }) => (
          <span key={r} className="rounded-full border border-border bg-muted/60 px-3 py-1 text-sm font-semibold tabular-nums">{r}: <span className={n ? "text-accent" : "text-muted-foreground"}>{n}</span></span>
        ))}
      </div>
    </section>
  );
}
